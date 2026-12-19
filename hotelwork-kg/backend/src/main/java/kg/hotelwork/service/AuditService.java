package kg.hotelwork.service;

import kg.hotelwork.domain.AuditLog;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.repo.AuditRepo;
import org.springframework.stereotype.Service;

@Service
public class AuditService {
    private final AuditRepo repo;

    public AuditService(AuditRepo repo) { this.repo = repo; }

    public void log(Employee actor, String action, String entity, String details) {
        AuditLog log = new AuditLog();
        log.setHotelId(actor.getHotelId());
        log.setActorId(actor.getId());
        log.setAction(action);
        log.setEntity(entity);
        log.setDetails(details);
        repo.save(log);
    }
}
