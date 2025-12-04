// Kambaz/Quizzes/schema.js
import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
  {
    _id: String,
    
    // Basic Information
    title: { type: String, required: true, default: "New Quiz" },
    description: { type: String, default: "" },
    course: { type: String, ref: "CourseModel", required: true },
    
    // Quiz Type and Assignment Group
    quizType: {
      type: String,
      enum: ["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"],
      default: "Graded Quiz"
    },
    assignmentGroup: {
      type: String,
      enum: ["Quizzes", "Exams", "Assignments", "Project"],
      default: "Quizzes"
    },
    
    // Configuration Options
    shuffleAnswers: { type: Boolean, default: true },
    timeLimit: { type: Number, default: 20 }, // in minutes
    multipleAttempts: { type: Boolean, default: false },
    howManyAttempts: { type: Number, default: 1 },
    showCorrectAnswers: { type: String, default: "Immediately" },
    accessCode: { type: String, default: "" },
    oneQuestionAtATime: { type: Boolean, default: true },
    webcamRequired: { type: Boolean, default: false },
    lockQuestionsAfterAnswering: { type: Boolean, default: false },
    
    // Date Settings - Using Date type for proper date handling
    dueDate: Date,
    availableDate: Date,
    untilDate: Date,
    
    // Status
    published: { type: Boolean, default: false },
    
    // Points (sum of all question points)
    points: { type: Number, default: 0 }
  },
  { collection: "quizzes" }
);

export default quizSchema;