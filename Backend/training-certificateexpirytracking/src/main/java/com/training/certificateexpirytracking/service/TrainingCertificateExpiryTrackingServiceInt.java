
package com.training.certificateexpirytracking.service;

import java.util.List;

import com.training.certificateexpirytracking.entity.TrainingCertificateExpiryTracking;

public interface TrainingCertificateExpiryTrackingServiceInt {

    // CREATE
    TrainingCertificateExpiryTracking saveCertificate(
            TrainingCertificateExpiryTracking certificate);

    // READ ALL
    List<TrainingCertificateExpiryTracking> getAllCertificates();

    // READ BY ID
    TrainingCertificateExpiryTracking getCertificateById(Long id);

    // SEARCH USING THREE PARAMETERS
    List<TrainingCertificateExpiryTracking> getCertificateByDetails(
            String employeeName,
            String certificationName,
            String department);

    // UPDATE
    TrainingCertificateExpiryTracking updateCertificate(
            Long id,
            TrainingCertificateExpiryTracking certificate);

    // DELETE
    void deleteCertificate(Long id);
}
