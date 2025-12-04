// Kambaz/Attempts/schema.js
import mongoose from "mongoose";

// Nested schema for individual answers (does not create a separate collection)
const answerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    answer: mongoose.Schema.Types.Mixed, // Can be Number, Boolean, or String depending on question type
    isCorrect: { type: Boolean, default: false },
    pointsEarned: { type: Number, default: 0 }
  },
  { _id: false } // Don't create _id for each answer subdocument
);

// Main attempt schema
const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    
    // Reference Information
    quiz: { type: String, ref: "QuizModel", required: true },
    student: { type: String, ref: "UserModel", required: true },
    course: { type: String, ref: "CourseModel", required: true }, // Redundant but speeds up queries
    
    // Attempt Information
    attemptNumber: { type: Number, required: true, default: 1 },
    startedAt: { type: Date, default: Date.now },
    submittedAt: Date,
    
    // Answers Array (uses nested answerSchema)
    answers: [answerSchema],
    
    // Score Information
    score: { type: Number, default: 0 },
    totalPoints: { type: Number, required: true },
    
    // Status
    isCompleted: { type: Boolean, default: false }
  },
  { collection: "quizAttempts" }
);

export default attemptSchema;