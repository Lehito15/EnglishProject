package com.studyspace.finder;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"simulator.enabled=false", "auth.allowed-domains=student.uni.edu"})
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class SpaceApiTest {

    // Seed data: 1 = Reading Room (120 seats, 74 taken), 5 = Humanities Hall (full), 7 = Group Room A (empty)

    @Autowired
    MockMvc mvc;

    @Test
    void listsSeededSpaces() throws Exception {
        mvc.perform(get("/api/spaces"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(9)))
                .andExpect(jsonPath("$[0].freeSeats").value(46))
                .andExpect(jsonPath("$[0].status").value("FREE"));
    }

    @Test
    void filtersByQuietAndSockets() throws Exception {
        mvc.perform(get("/api/spaces").param("quiet", "true").param("sockets", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[*].quiet", everyItem(org.hamcrest.Matchers.is(true))));
    }

    @Test
    void onlyStudentDomainCanSignIn() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"someone@gmail.com\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"not-an-email\"}"))
                .andExpect(status().isBadRequest());
        String auth = login("Anna.Nowak@Student.Uni.Edu");
        mvc.perform(get("/api/auth/me").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("anna.nowak@student.uni.edu"));
    }

    @Test
    void changesRequireSignIn() throws Exception {
        mvc.perform(post("/api/spaces/1/check-in")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/spaces/1/check-in").header("Authorization", "Bearer made-up"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/spaces/1/reports").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"level\":\"QUIET\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void checkInAndOutChangeSeatCount() throws Exception {
        String auth = login("anna@student.uni.edu");
        mvc.perform(post("/api/spaces/1/check-in").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.occupiedSeats").value(75));
        mvc.perform(get("/api/auth/me").header("Authorization", auth))
                .andExpect(jsonPath("$.checkedInSpaceId").value(1));
        mvc.perform(post("/api/spaces/1/check-in").header("Authorization", auth))
                .andExpect(status().isConflict()); // no double check-in
        mvc.perform(post("/api/spaces/1/check-out").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.occupiedSeats").value(74));
    }

    @Test
    void checkingInElsewhereFreesThePreviousSeat() throws Exception {
        String auth = login("anna@student.uni.edu");
        mvc.perform(post("/api/spaces/1/check-in").header("Authorization", auth));
        mvc.perform(post("/api/spaces/3/check-in").header("Authorization", auth))
                .andExpect(jsonPath("$.occupiedSeats").value(19));
        mvc.perform(get("/api/spaces/1")).andExpect(jsonPath("$.occupiedSeats").value(74));
    }

    @Test
    void cannotCheckInToFullSpaceOrOutOfSpaceYouAreNotIn() throws Exception {
        String auth = login("anna@student.uni.edu");
        mvc.perform(post("/api/spaces/5/check-in").header("Authorization", auth)).andExpect(status().isConflict());
        mvc.perform(post("/api/spaces/1/check-out").header("Authorization", auth)).andExpect(status().isConflict());
    }

    @Test
    void reportsAreSummarisedAsFeedback() throws Exception {
        String auth = login("anna@student.uni.edu");
        for (String level : new String[]{"CROWDED", "QUIET", "CROWDED"}) {
            mvc.perform(post("/api/spaces/2/reports").header("Authorization", auth)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"level\":\"" + level + "\"}"))
                    .andExpect(status().isOk());
        }
        mvc.perform(get("/api/spaces/2"))
                .andExpect(jsonPath("$.feedback.crowded").value(2))
                .andExpect(jsonPath("$.feedback.quiet").value(1))
                .andExpect(jsonPath("$.feedback.dominant").value("CROWDED"));
    }

    @Test
    void rejectsUnknownReportLevelAndMissingSpace() throws Exception {
        mvc.perform(post("/api/spaces/2/reports").header("Authorization", login("anna@student.uni.edu"))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/spaces/999")).andExpect(status().isNotFound());
    }

    /** Signs in and returns the Authorization header value. */
    private String login(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + com.jayway.jsonpath.JsonPath.read(body, "$.token");
    }
}
