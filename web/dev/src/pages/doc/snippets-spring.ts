// Code that customers copy and paste (Spring Boot). Each block is a string.

export const pomCode = `<!-- pom.xml: add this inside <dependencies> -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
`;

export const ymlCode = `# src/main/resources/application.yml
idlink:
  authorize-url: https://api.idlink.duckdns.org/oauth2/authorize
  token-url: https://api.idlink.duckdns.org/auth/token
  me-url: https://api.idlink.duckdns.org/users/me
  client-id: YOUR_CLIENT_ID
  # Read from an environment variable: never commit the secret to Git
  client-secret: \${IDLINK_CLIENT_SECRET}
  # Must match the Redirect URI registered in step 2
  redirect-uri: http://localhost:8080/callback
`;

export const propertiesCode = `// src/main/java/com/example/demo/idlink/IdLinkProperties.java
package com.example.demo.idlink;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "idlink")
public record IdLinkProperties(
        String authorizeUrl,
        String tokenUrl,
        String meUrl,
        String clientId,
        String clientSecret,
        String redirectUri) {
}
`;

export const mainCode = `// src/main/java/com/example/demo/DemoApplication.java
package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan // loads IdLinkProperties from application.yml
public class DemoApplication {

    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
`;

export const serviceCode = `// src/main/java/com/example/demo/idlink/IdLinkService.java
package com.example.demo.idlink;

import jakarta.servlet.http.HttpSession;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Map;

@Service
public class IdLinkService {

    private static final String SESSION_VERIFIER = "idlink.pkce.verifier";
    private static final String SESSION_STATE = "idlink.pkce.state";

    private final IdLinkProperties props;
    private final SecureRandom random = new SecureRandom();
    private final RestClient http = RestClient.create();

    public IdLinkService(IdLinkProperties props) {
        this.props = props;
    }

    // ---------- Step 1: build the IDLink login URL ----------
    public String startLogin(HttpSession session) {
        String verifier = randomString(64);
        String challenge = sha256Base64Url(verifier);
        String state = randomString(16);

        // Kept in the HTTP session until the user comes back
        session.setAttribute(SESSION_VERIFIER, verifier);
        session.setAttribute(SESSION_STATE, state);

        return props.authorizeUrl()
                + "?client_id=" + enc(props.clientId())
                + "&redirect_uri=" + enc(props.redirectUri())
                + "&state=" + state
                + "&code_challenge=" + challenge
                + "&code_challenge_method=S256";
    }

    // ---------- Step 2: exchange the code for tokens, then load the user ----------
    public Map<String, Object> completeLogin(HttpSession session, String code, String state) {
        String verifier = (String) session.getAttribute(SESSION_VERIFIER);
        String expectedState = (String) session.getAttribute(SESSION_STATE);

        if (code == null || verifier == null || expectedState == null) {
            throw new IllegalStateException("PKCE data not found. Please restart the login.");
        }
        if (!expectedState.equals(state)) {
            throw new IllegalStateException("Invalid state (CSRF protection).");
        }
        // A code can only be used once
        session.removeAttribute(SESSION_VERIFIER);
        session.removeAttribute(SESSION_STATE);

        Map<String, String> body = Map.of(
                "grant_type", "authorization_code",
                "code", code,
                "code_verifier", verifier,
                "client_id", props.clientId(),
                "client_secret", props.clientSecret(),
                "redirect_uri", props.redirectUri());

        Map<String, Object> tokens = http.post()
                .uri(props.tokenUrl())
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(new ParameterizedTypeReference<Map<String, Object>>() {});

        if (tokens == null || !(tokens.get("accessToken") instanceof String accessToken)) {
            throw new IllegalStateException("IDLink did not return an access token.");
        }
        return getMe(accessToken);
    }

    // ---------- Step 3: get the signed-in user ----------
    private Map<String, Object> getMe(String accessToken) {
        return http.get()
                .uri(props.meUrl())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .retrieve()
                .body(new ParameterizedTypeReference<Map<String, Object>>() {});
    }

    // ---------- PKCE helpers ----------
    private String randomString(int length) {
        byte[] bytes = new byte[length];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes).substring(0, length);
    }

    private static String sha256Base64Url(String text) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String enc(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
`;

export const controllerCode = `// src/main/java/com/example/demo/idlink/AuthController.java
package com.example.demo.idlink;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.net.URI;

@RestController
public class AuthController {

    private final IdLinkService idLink;

    public AuthController(IdLinkService idLink) {
        this.idLink = idLink;
    }

    // Open http://localhost:8080/login to start the sign-in
    @GetMapping("/login")
    public ResponseEntity<Void> login(HttpSession session) {
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(idLink.startLogin(session)))
                .build();
    }

    // IDLink sends the user back here: this URL is your redirect_uri
    @GetMapping("/callback")
    public ResponseEntity<?> callback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            @RequestParam(name = "error_description", required = false) String errorDescription,
            HttpSession session) {

        if (error != null) {
            return ResponseEntity.badRequest().body(errorDescription != null ? errorDescription : error);
        }
        try {
            // You decide what to keep and where (session, database, your own JWT...)
            session.setAttribute("user", idLink.completeLogin(session, code, state));
            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create("/me")).build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (RestClientResponseException e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body("IDLink returned HTTP " + e.getStatusCode().value());
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body("IDLink is unreachable.");
        }
    }

    // The signed-in user, as returned by IDLink
    @GetMapping("/me")
    public ResponseEntity<?> me(HttpSession session) {
        Object user = session.getAttribute("user");
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not signed in.");
        }
        return ResponseEntity.ok(user);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.noContent().build();
    }
}
`;

export const runUnixCode = `export IDLINK_CLIENT_SECRET="paste-your-client-secret-here"
./mvnw spring-boot:run
`;

export const runWinCode = `$env:IDLINK_CLIENT_SECRET="paste-your-client-secret-here"
.\\mvnw spring-boot:run
`;
