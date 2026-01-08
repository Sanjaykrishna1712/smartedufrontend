import validator from 'validator';

export const validateTeacherData = (data: any) => {
  const errors: string[] = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters');
  }

  if (!data.email || !validator.isEmail(data.email)) {
    errors.push('Valid email is required');
  }

  if (!data.phone || !validator.isMobilePhone(data.phone, 'any')) {
    errors.push('Valid phone number is required');
  }

  if (!data.password || data.password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (!data.subject || data.subject.trim().length < 2) {
    errors.push('Subject is required');
  }

  if (!data.joinDate) {
    errors.push('Join date is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

export const validateBulkTeacherData = (row: any) => {
  const errors: string[] = [];

  if (!row.name || row.name.trim().length < 2) {
    errors.push(`Row ${row._rowNum}: Name is required`);
  }

  if (!row.email || !validator.isEmail(row.email)) {
    errors.push(`Row ${row._rowNum}: Valid email is required`);
  }

  if (!row.phone) {
    errors.push(`Row ${row._rowNum}: Phone number is required`);
  }

  if (!row.password) {
    errors.push(`Row ${row._rowNum}: Password is required`);
  } else if (row.password.length < 6) {
    errors.push(`Row ${row._rowNum}: Password must be at least 6 characters`);
  }

  if (!row.subject) {
    errors.push(`Row ${row._rowNum}: Subject is required`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
};