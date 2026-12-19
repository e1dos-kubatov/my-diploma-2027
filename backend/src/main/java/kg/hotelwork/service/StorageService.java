package kg.hotelwork.service;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.*;

import java.net.URI;

/** S3-compatible object storage (MinIO, AWS S3, Cloudflare R2, ...) for private task photos. */
@Service
public class StorageService {
    private static final Logger log = LoggerFactory.getLogger(StorageService.class);

    private final S3Client client;
    private final String bucket;

    public StorageService(@Value("${app.s3.endpoint}") String endpoint,
                          @Value("${app.s3.region}") String region,
                          @Value("${app.s3.bucket}") String bucket,
                          @Value("${app.s3.access-key}") String accessKey,
                          @Value("${app.s3.secret-key}") String secretKey) {
        this.bucket = bucket;
        this.client = S3Client.builder()
            .endpointOverride(URI.create(endpoint))
            .region(Region.of(region))
            .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey)))
            .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
            .build();
    }

    @PostConstruct
    void ensureBucket() {
        try {
            try {
                client.headBucket(HeadBucketRequest.builder().bucket(bucket).build());
            } catch (NoSuchBucketException e) {
                client.createBucket(CreateBucketRequest.builder().bucket(bucket).build());
            }
        } catch (Exception e) {
            log.warn("Object storage is not reachable yet ({}). Uploads will fail until it is.", e.getMessage());
        }
    }

    public void put(String key, byte[] data, String contentType) {
        PutObjectRequest request = PutObjectRequest.builder().bucket(bucket).key(key).contentType(contentType).build();
        try {
            client.putObject(request, RequestBody.fromBytes(data));
        } catch (NoSuchBucketException e) {
            // Storage came up after the backend: create the bucket now and retry once.
            client.createBucket(CreateBucketRequest.builder().bucket(bucket).build());
            client.putObject(request, RequestBody.fromBytes(data));
        }
    }

    public byte[] get(String key) {
        return client.getObjectAsBytes(GetObjectRequest.builder().bucket(bucket).key(key).build()).asByteArray();
    }

    public void delete(String key) {
        client.deleteObject(DeleteObjectRequest.builder().bucket(bucket).key(key).build());
    }
}
