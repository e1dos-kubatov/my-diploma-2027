package kg.hotelwork.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.repo.EmployeeRepo;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    private final EmployeeRepo employees;

    public JwtAuthFilter(JwtService jwt, EmployeeRepo employees) {
        this.jwt = jwt;
        this.employees = employees;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            Long userId = jwt.parseUserId(header.substring(7));
            if (userId != null) {
                employees.findById(userId)
                    .filter(e -> !"INACTIVE".equals(e.getStatus()))
                    .ifPresent(e -> {
                        var auth = new UsernamePasswordAuthenticationToken(
                            e, null, List.of(new SimpleGrantedAuthority("ROLE_" + e.getRole().name())));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    });
            }
        }
        chain.doFilter(req, res);
    }
}
