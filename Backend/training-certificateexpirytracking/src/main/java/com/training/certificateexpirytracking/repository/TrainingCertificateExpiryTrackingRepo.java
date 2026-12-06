
package com.training.certificateexpirytracking.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.training.certificateexpirytracking.entity.TrainingCertificateExpiryTracking;

@Repository
public interface TrainingCertificateExpiryTrackingRepo
        extends JpaRepository<TrainingCertificateExpiryTracking, Long> {

    // Search using three parameters
    List<TrainingCertificateExpiryTracking>
    findByEmployeeNameAndCertificationNameAndDepartment(
            String employeeName,
            String certificationName,
            String department);
}
