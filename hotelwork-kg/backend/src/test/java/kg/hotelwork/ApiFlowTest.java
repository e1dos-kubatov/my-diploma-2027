package kg.hotelwork;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiFlowTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    private String register(String email) throws Exception {
        String body = """
            {"hotelName":"Test Hotel","firstName":"Test","lastName":"Owner","email":"%s","password":"password123","roomsPerFloor":[2,3]}
            """.formatted(email);
        String res = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        JsonNode json = mapper.readTree(res);
        return json.get("token").asText();
    }

    @Test
    void protectedEndpointsRequireToken() throws Exception {
        mvc.perform(get("/api/employees")).andExpect(status().isUnauthorized());
    }

    @Test
    void registerThenReadProfileWithPermissions() throws Exception {
        String token = register("owner1@test.kg");
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.user.role").value("OWNER"))
            .andExpect(jsonPath("$.permissions.manageSettings").value(true));
    }

    @Test
    void employeeCannotCreateStaffAccounts() throws Exception {
        String ownerToken = register("owner2@test.kg");
        String create = """
            {"email":"maid@test.kg","password":"password123","firstName":"Maid","lastName":"One","role":"EMPLOYEE"}
            """;
        mvc.perform(post("/api/employees").header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON).content(create))
            .andExpect(status().isOk());

        String login = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"maid@test.kg\",\"password\":\"password123\"}"))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String maidToken = mapper.readTree(login).get("token").asText();

        mvc.perform(post("/api/employees").header("Authorization", "Bearer " + maidToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"x@test.kg\",\"password\":\"password123\",\"firstName\":\"X\",\"lastName\":\"Y\"}"))
            .andExpect(status().isForbidden());
    }

    @Test
    void registrationCreatesRoomsPerFloor() throws Exception {
        String token = register("owner4@test.kg");
        mvc.perform(get("/api/rooms").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(5))
            .andExpect(jsonPath("$[0].roomNumber").value("101"));
    }

    @Test
    void wrongPasswordIsRejected() throws Exception {
        register("owner3@test.kg");
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"owner3@test.kg\",\"password\":\"nope-nope\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").exists());
    }
}
