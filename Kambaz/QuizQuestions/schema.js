// Kambaz/QuizQuestions/schema.js
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    _id: String,
    
    // References
    quiz: { type: String, ref: "QuizModel", required: true },
    course: { type: String, ref: "CourseModel", required: true },
    
    // Basic Information
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ["multiple-choice", "true-false", "fill-in-blank"],
      required: true
    },
    points: { type: Number, required: true, default: 1 },
    question: { type: String, required: true }, // WYSIWYG content
    
    // Multiple Choice Fields
    choices: [String], // Array of choice options
    
    // Correct Answer (type varies by question type)
    // - For multiple-choice: Number (index of correct choice)
    // - For true-false: Boolean (true or false)
    // - For fill-in-blank: not used (use possibleAnswers instead)
    correctAnswer: mongoose.Schema.Types.Mixed,
    
    // Fill in Blank Fields
    possibleAnswers: [String], // Array of possible correct answers (case insensitive)
    
    // UI State (for editing)
    isEditing: { type: Boolean, default: false }
  },
  { collection: "quizQuestions" }
);

export default questionSchema;