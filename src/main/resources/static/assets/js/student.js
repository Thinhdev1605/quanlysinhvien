// ==============================================================
// LAB 03: CRUD API Sinh viên dùng Spring Boot và SQL Server
// File: static/assets/js/student.js
// ==============================================================

const API_BASE = '/api/students';

document.addEventListener("DOMContentLoaded", () => {
    // Kiểm tra xem đang ở trang form hay trang danh sách của AdminLTE
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page');

    const pageList = document.getElementById('page-list');
    const pageForm = document.getElementById('page-form');

    if (page === 'form') {
        if (pageList) pageList.style.display = 'none';
        if (pageForm) pageForm.style.display = 'block';
        initStudentForm();
    } else {
        if (pageList) pageList.style.display = 'block';
        if (pageForm) pageForm.style.display = 'none';
        loadStudents();
        loadStats();
    }

    // Lắng nghe sự kiện submit form tìm kiếm nếu có
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            searchStudents();
        });
    }

    // Lắng nghe sự kiện submit form sinh viên nếu có
    const studentForm = document.getElementById('studentForm');
    if (studentForm) {
        studentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleSaveStudent();
        });
    }
});

// 1. Tải danh sách sinh viên
async function loadStudents(keyword = '') {
    const tbody = document.getElementById("studentTableBody");
    if (!tbody) return;

    try {
        let url = API_BASE;
        if (keyword && keyword.trim() !== '') {
            url += `?keyword=${encodeURIComponent(keyword.trim())}`;
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const students = await response.json();
        renderStudents(students);
    } catch (error) {
        console.error("Lỗi khi tải dữ liệu sinh viên:", error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    <i class="bi bi-exclamation-triangle me-2"></i>Không thể tải dữ liệu sinh viên (${error.message})
                </td>
            </tr>
        `;
    }
}

// 2. Tìm kiếm sinh viên
function searchStudents() {
    const keywordInput = document.getElementById('keyword');
    const keyword = keywordInput ? keywordInput.value.trim() : '';
    loadStudents(keyword);
}

// 3. Render danh sách sinh viên ra bảng
function renderStudents(students) {
    const tbody = document.getElementById("studentTableBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    const countBadge = document.getElementById('tableCountBadge');
    if (countBadge) {
        countBadge.textContent = students.length;
    }

    if (!students || students.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-4">
                    <i class="bi bi-inbox me-2"></i>Không tìm thấy sinh viên nào.
                </td>
            </tr>
        `;
        return;
    }

    students.forEach((student, index) => {
        const row = `
            <tr>
                <td><span class="badge bg-secondary-subtle text-dark font-monospace">${escapeHtml(student.studentCode || '')}</span></td>
                <td class="fw-semibold">${escapeHtml(student.fullName || '')}</td>
                <td><a href="mailto:${escapeHtml(student.email || '')}" class="text-decoration-none">${escapeHtml(student.email || '')}</a></td>
                <td>${escapeHtml(student.phone || 'Chưa có')}</td>
                <td><span class="badge bg-info-subtle text-info border border-info-subtle">${escapeHtml(student.className || 'Chưa phân lớp')}</span></td>
                <td class="text-end">
                    <div class="table-actions d-flex justify-content-end gap-1">
                        <!-- Xem -->
                        <a
                            class="btn btn-info btn-sm"
                            href="index.html?page=form&id=${encodeURIComponent(student.id)}&mode=view"
                            title="Xem chi tiết"
                        >
                            <i class="bi bi-eye"></i>
                        </a>
                        <!-- Sửa -->
                        <a
                            class="btn btn-warning btn-sm"
                            href="index.html?page=form&id=${encodeURIComponent(student.id)}&mode=edit"
                            title="Sửa thông tin"
                        >
                            <i class="bi bi-pencil-square"></i>
                        </a>
                        <!-- Xóa -->
                        <button
                            class="btn btn-danger btn-sm"
                            onclick="deleteStudent('${student.id}', '${escapeHtml(student.fullName)}')"
                            title="Xóa"
                        >
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// 4. Xóa sinh viên
async function deleteStudent(id, name) {
    if (!confirm(`Bạn có chắc chắn muốn xóa sinh viên "${name || ''}" không?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Xóa sinh viên thành công!');
            loadStudents();
            loadStats();
        } else {
            alert(`Lỗi khi xóa: ${response.status}`);
        }
    } catch (error) {
        console.error("Lỗi xóa sinh viên:", error);
        alert(`Lỗi hệ thống: ${error.message}`);
    }
}

// 5. Khởi tạo form Thêm / Sửa / Xem chi tiết
async function initStudentForm() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const mode = params.get('mode') || 'create';

    const pageHeading = document.getElementById('pageHeading');
    const formTitle = document.getElementById('formTitle');
    const submitButton = document.getElementById('submitButton');
    const codeAutoBadge = document.getElementById('codeAutoBadge');

    const studentCodeInput = document.getElementById('studentCode');
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const classNameInput = document.getElementById('className');

    if (mode === 'create') {
        if (pageHeading) pageHeading.textContent = 'Thêm sinh viên mới';
        if (formTitle) formTitle.innerHTML = '<i class="bi bi-person-plus-fill me-2 text-primary"></i>Nhập thông tin sinh viên mới';
        if (submitButton) submitButton.innerHTML = '<i class="bi bi-check-circle me-1"></i>Thêm sinh viên';

        // Lấy mã SV tiếp theo
        try {
            const res = await fetch(`${API_BASE}/next-code`);
            if (res.ok) {
                const data = await res.json();
                if (studentCodeInput) studentCodeInput.value = data.nextStudentCode || 'SV011';
            }
        } catch (e) {
            if (studentCodeInput) studentCodeInput.value = 'SV011';
        }
    } else {
        if (!id) {
            alert('Thiếu ID sinh viên!');
            window.location.href = 'index.html';
            return;
        }

        // Tải chi tiết sinh viên từ API
        try {
            const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`);
            if (!res.ok) throw new Error('Không tìm thấy sinh viên');
            const s = await res.json();

            if (studentCodeInput) studentCodeInput.value = s.studentCode || '';
            if (fullNameInput) fullNameInput.value = s.fullName || '';
            if (emailInput) emailInput.value = s.email || '';
            if (phoneInput) phoneInput.value = s.phone || '';
            if (classNameInput) classNameInput.value = s.className || '';

            if (mode === 'view') {
                if (pageHeading) pageHeading.textContent = 'Chi tiết sinh viên';
                if (formTitle) formTitle.innerHTML = '<i class="bi bi-eye-fill me-2 text-info"></i>Hồ sơ chi tiết sinh viên';
                if (submitButton) submitButton.style.display = 'none';
                if (codeAutoBadge) codeAutoBadge.style.display = 'none';

                // Khóa các trường
                [studentCodeInput, fullNameInput, emailInput, phoneInput, classNameInput].forEach(inp => {
                    if (inp) inp.setAttribute('readonly', 'readonly');
                });
            } else if (mode === 'edit') {
                if (pageHeading) pageHeading.textContent = 'Cập nhật sinh viên';
                if (formTitle) formTitle.innerHTML = '<i class="bi bi-pencil-square me-2 text-warning"></i>Chỉnh sửa thông tin sinh viên';
                if (submitButton) submitButton.innerHTML = '<i class="bi bi-save me-1"></i>Lưu thay đổi';
                if (codeAutoBadge) codeAutoBadge.style.display = 'none';
            }
        } catch (err) {
            alert('Không thể tải thông tin sinh viên: ' + err.message);
            window.location.href = 'index.html';
        }
    }
}

// 6. Xử lý lưu form (Thêm hoặc Sửa)
async function handleSaveStudent() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const mode = params.get('mode') || 'create';

    const studentCode = document.getElementById('studentCode')?.value.trim();
    const fullName = document.getElementById('fullName')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();
    const className = document.getElementById('className')?.value.trim();

    if (!studentCode || !fullName || !email) {
        alert('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
        return;
    }

    const payload = {
        studentCode,
        fullName,
        email,
        phone,
        className
    };

    try {
        let url = API_BASE;
        let method = 'POST';

        if (mode === 'edit' && id) {
            url = `${API_BASE}/${encodeURIComponent(id)}`;
            method = 'PUT';
            payload.id = id;
        }

        const res = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert(mode === 'edit' ? 'Cập nhật sinh viên thành công!' : 'Thêm sinh viên thành công!');
            window.location.href = 'index.html';
        } else {
            const errText = await res.text();
            alert(`Lỗi (${res.status}): ${errText}`);
        }
    } catch (err) {
        alert(`Lỗi hệ thống: ${err.message}`);
    }
}

// 7. Thống kê nhanh cho dashboard
async function loadStats() {
    try {
        const res = await fetch(API_BASE);
        if (!res.ok) return;
        const students = await res.json();

        const statTotal = document.getElementById('statTotalStudents');
        if (statTotal) statTotal.textContent = students.length;

        const statClasses = document.getElementById('statTotalClasses');
        if (statClasses) {
            const uniqueClasses = new Set(students.map(s => s.className).filter(Boolean));
            statClasses.textContent = uniqueClasses.size;
        }

        const statNext = document.getElementById('statNextCode');
        if (statNext) {
            const nextRes = await fetch(`${API_BASE}/next-code`);
            if (nextRes.ok) {
                const data = await nextRes.json();
                statNext.textContent = data.nextStudentCode || 'SV011';
            }
        }
    } catch (e) {
        console.warn("Không tải được stats:", e);
    }
}

// Hàm phụ trợ escape HTML chống XSS
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
