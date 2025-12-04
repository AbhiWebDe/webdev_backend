// Kambaz/Attempts/dao.js
// FIXED: Correct totalPoints calculation and strict type comparison

import model from "./model.js";
import QuizQuestionsDao from "../QuizQuestions/dao.js";
import QuizzesDao from "../Quizzes/dao.js";
import { v4 as uuidv4 } from "uuid";

export default function AttemptsDao() {
  const quizQuestionsDao = QuizQuestionsDao();
  const quizzesDao = QuizzesDao();

  // Create a new quiz attempt with auto-grading
  const createAttempt = async (attemptData) => {
    const { quizId, studentId, courseId, answers } = attemptData;
    
    // Get all questions for this quiz
    const questions = await quizQuestionsDao.fetchQuizQuestions(quizId);
    
    // ✅ FIX: Calculate totalPoints from questions (real-time)
    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);
    
    // Calculate attempt number
    const existingAttempts = await model.find({ 
      quiz: quizId, 
      student: studentId 
    }).sort({ attemptNumber: -1 });
    const attemptNumber = existingAttempts.length > 0 
      ? existingAttempts[0].attemptNumber + 1 
      : 1;
    
    // Grade the answers
    const gradedAnswers = gradeQuizAnswers(questions, answers);
    const totalScore = gradedAnswers.reduce((sum, a) => sum + a.pointsEarned, 0);
    
    // Create the attempt
    const newAttempt = {
      _id: uuidv4(),
      quiz: quizId,
      student: studentId,
      course: courseId,
      attemptNumber: attemptNumber,
      startedAt: new Date(),
      submittedAt: new Date(),
      answers: gradedAnswers,
      score: totalScore,
      totalPoints: totalPoints,  // ✅ Use calculated total from questions
      isCompleted: true
    };
    
    const created = await model.create(newAttempt);
    return created;
  };

  // Auto-grading function with strict type comparison
  const gradeQuizAnswers = (questions, studentAnswers) => {
    return questions.map((question) => {
      // Find student's answer for this question
      const studentAnswer = studentAnswers.find(
        (ans) => ans.questionId === question._id
      );
      
      if (!studentAnswer || studentAnswer.answer === null || studentAnswer.answer === undefined) {
        return {
          questionId: question._id,
          answer: null,
          isCorrect: false,
          pointsEarned: 0
        };
      }
      
      let isCorrect = false;
      
      // ✅ FIX: Strict type comparison based on question type
      switch (question.type) {
        case "multiple-choice":
          // Both should be numbers (index)
          const studentMC = Number(studentAnswer.answer);
          const correctMC = Number(question.correctAnswer);
          isCorrect = studentMC === correctMC;
          break;
          
        case "true-false":
          // Both should be booleans
          const studentTF = Boolean(studentAnswer.answer);
          const correctTF = Boolean(question.correctAnswer);
          isCorrect = studentTF === correctTF;
          break;
          
        case "fill-in-blank":
          // Case-insensitive string comparison
          const normalizedAnswer = String(studentAnswer.answer).toLowerCase().trim();
          
          // ✅ FIX: Handle empty possibleAnswers array
          if (!question.possibleAnswers || question.possibleAnswers.length === 0) {
            // Fallback: check against correctAnswer field if possibleAnswers is empty
            const correctAns = String(question.correctAnswer || "").toLowerCase().trim();
            isCorrect = normalizedAnswer === correctAns && normalizedAnswer !== "";
          } else {
            // Check against all possible answers
            isCorrect = question.possibleAnswers.some(
              (possibleAns) => {
                const normalized = String(possibleAns).toLowerCase().trim();
                return normalized === normalizedAnswer && normalized !== "";
              }
            );
          }
          break;
          
        default:
          isCorrect = false;
      }
      
      return {
        questionId: question._id,
        answer: studentAnswer.answer,
        isCorrect: isCorrect,
        pointsEarned: isCorrect ? question.points : 0
      };
    });
  };

  // Fetch all attempts for a student on a specific quiz
  const fetchAttempts = async (courseId, quizId, studentId) => {
    const attempts = await model.find({
      course: courseId,
      quiz: quizId,
      student: studentId
    }).sort({ attemptNumber: -1 }); // Most recent first
    
    return attempts;
  };

  // Fetch the latest attempt for a student on a quiz
  const fetchLatestAttempt = async (courseId, quizId, studentId) => {
    const attempt = await model.findOne({
      course: courseId,
      quiz: quizId,
      student: studentId
    }).sort({ attemptNumber: -1 });
    
    return attempt;
  };

  // Update an existing attempt (for incomplete attempts)
  const updateAttempt = async (courseId, quizId, attemptId, updateData) => {
    const result = await model.updateOne(
      { _id: attemptId, course: courseId, quiz: quizId },
      { $set: updateData }
    );
    return result;
  };

  // Get attempt count for a student on a quiz
  const getAttemptCount = async (quizId, studentId) => {
    const count = await model.countDocuments({
      quiz: quizId,
      student: studentId,
      isCompleted: true
    });
    return count;
  };

  // Check if student can take quiz (based on attempt limits)
  const canStudentTakeQuiz = async (quizId, studentId, courseId) => {
    const quizResults = await quizzesDao.findQuizById(courseId, quizId);
    const quiz = quizResults[0];
    
    if (!quiz.multipleAttempts) {
      const attemptCount = await getAttemptCount(quizId, studentId);
      return attemptCount === 0;
    }
    
    const attemptCount = await getAttemptCount(quizId, studentId);
    return attemptCount < quiz.howManyAttempts;
  };

  return {
    createAttempt,
    fetchAttempts,
    fetchLatestAttempt,
    updateAttempt,
    getAttemptCount,
    canStudentTakeQuiz,
    gradeQuizAnswers
  };
}