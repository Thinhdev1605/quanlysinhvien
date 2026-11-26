package com.example.student.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.student.entity.Student;
import com.example.student.repository.StudentRepository;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> getAll() {
        return studentRepository.findAll();
    }

    public List<Student> search(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return studentRepository.findAll();
        }
        String value = keyword.trim();
        return studentRepository.findByStudentCodeContainingIgnoreCaseOrFullNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrPhoneContainingIgnoreCase(
                value, value, value, value);
    }

    public Student getById(UUID id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sinh viên với id: " + id));
    }

    public Student save(Student student) {
        return studentRepository.save(student);
    }

    public void delete(UUID id) {
        studentRepository.deleteById(id);
    }

    public String getNextStudentCode() {
        List<Student> all = studentRepository.findAll();
        int maxNum = 0;
        for (Student s : all) {
            if (s.getStudentCode() != null && s.getStudentCode().toUpperCase().startsWith("SV")) {
                try {
                    int num = Integer.parseInt(s.getStudentCode().substring(2).trim());
                    if (num > maxNum) {
                        maxNum = num;
                    }
                } catch (Exception ignored) {
                }
            }
        }
        return String.format("SV%03d", maxNum + 1);
    }
}
