// src/utils/dataTransformer.ts
export const transformTeacherToAPI = (teacher: any) => {
  return {
    name: teacher.name,
    email: teacher.email,
    phone: teacher.phone,
    subject: teacher.subject,
    classes: teacher.classes || [],
    qualifications: Array.isArray(teacher.qualifications) 
      ? teacher.qualifications 
      : [teacher.qualifications],
    experience: teacher.experience || 0,
    address: teacher.address || '',
    date_of_birth: teacher.dateOfBirth || teacher.date_of_birth,
    emergency_contact: teacher.emergencyContact || teacher.phone,
    status: teacher.status || 'active',
    gender: teacher.gender || '',
    blood_group: teacher.bloodGroup || '',
    designation: teacher.designation || 'Teacher',
    department: teacher.department || '',
    salary: teacher.salary
  };
};

export const transformTeacherFromAPI = (teacher: any) => {
  return {
    ...teacher,
    id: teacher._id,
    joinDate: teacher.join_date,
    dateOfBirth: teacher.date_of_birth,
    emergencyContact: teacher.emergency_contact,
    profileImage: teacher.profile_image,
    qualifications: Array.isArray(teacher.qualifications) 
      ? teacher.qualifications.join(', ') 
      : teacher.qualifications || ''
  };
};