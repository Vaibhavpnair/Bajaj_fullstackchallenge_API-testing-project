const config = {
  port: Number(process.env.PORT || 3000),
  userId: process.env.USER_ID || "yourfullname_ddmmyyyy",
  emailId: process.env.EMAIL_ID || "your.college.email@srmist.edu.in",
  collegeRollNumber: process.env.COLLEGE_ROLL_NUMBER || "your_roll_number"
};

module.exports = { config };
