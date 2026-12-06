
package com.training.certificateexpirytracking.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.training.certificateexpirytracking.entity.TrainingCertificateExpiryTracking;
import com.training.certificateexpirytracking.repository.TrainingCertificateExpiryTrackingRepo;

@Service
public class TrainingCertificateExpiryTrackingServiceImpl
        implements TrainingCertificateExpiryTrackingServiceInt {

    @Autowired
    private TrainingCertificateExpiryTrackingRepo repo;

    // CREATE
    @Override
    public TrainingCertificateExpiryTracking saveCertificate(
            TrainingCertificateExpiryTracking certificate) {

        certificate.setId(null);

        return repo.save(certificate);
    }

    // READ ALL
    @Override
    public List<TrainingCertificateExpiryTracking> getAllCertificates() {

        return repo.findAll();
    }

    // READ BY ID
    @Override
    public TrainingCertificateExpiryTracking getCertificateById(Long id) {

        return repo.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Certificate not found with ID: " + id));
    }

    // SEARCH USING THREE PARAMETERS
    @Override
    public List<TrainingCertificateExpiryTracking> getCertificateByDetails(
            String employeeName,
            String certificationName,
            String department) {

        return repo.findByEmployeeNameAndCertificationNameAndDepartment(
                employeeName,
                certificationName,
                department);
    }

    // UPDATE
    @Override
    public TrainingCertificateExpiryTracking updateCertificate(
            Long id,
            TrainingCertificateExpiryTracking certificate) {

        TrainingCertificateExpiryTracking existingCertificate =
                getCertificateById(id);

        existingCertificate.setEmployeeName(
                certificate.getEmployeeName());

        existingCertificate.setEmployeeCode(
                certificate.getEmployeeCode());

        existingCertificate.setDepartment(
                certificate.getDepartment());

        existingCertificate.setCertificationName(
                certificate.getCertificationName());

        existingCertificate.setIssuingOrganization(
                certificate.getIssuingOrganization());

        existingCertificate.setIssueDate(
                certificate.getIssueDate());

        existingCertificate.setExpiryDate(
                certificate.getExpiryDate());

        return repo.save(existingCertificate);
    }

    // DELETE
    @Override
    public void deleteCertificate(Long id) {

        TrainingCertificateExpiryTracking existingCertificate =
                getCertificateById(id);

        repo.delete(existingCertificate);
    }
}
