// Kambaz/QuizQuestions/dao.js
import model from "./model.js";
import QuizzesDao from "../Quizzes/dao.js";
import { v4 as uuidv4 } from "uuid";

export default function QuizQuestionsDao() {
  const quizzesDao = QuizzesDao();

  // Fetch all questions for a specific quiz
  const fetchQuizQuestions = async (quizId) => {
    const questions = await model.find({ quiz: quizId });
    return questions;
  };

  // Create a new question
  const createQuizQuestion = async (questionData) => {
    const newQuestion = {
      ...questionData,
      _id: uuidv4(),
      isEditing: false
    };
    const created = await model.create(newQuestion);
    
    // Update quiz total points
    await updateQuizTotalPoints(questionData.quiz);
    
    return created;
  };

  // Update an existing question
  const updateQuizQuestion = async (courseId, quizId, questionId, updatedData) => {
    const result = await model.updateOne(
      { _id: questionId, course: courseId, quiz: quizId },
      { $set: updatedData }
    );
    
    // Update quiz total points
    await updateQuizTotalPoints(quizId);
    
    return result;
  };

  // Delete a question
  const deleteQuizQuestion = async (courseId, quizId, questionId) => {
    const result = await model.deleteOne({
      _id: questionId,
      quiz: quizId,
      course: courseId
    });
    
    // Update quiz total points
    await updateQuizTotalPoints(quizId);
    
    return result;
  };

  // Helper function to calculate and update quiz total points
  const updateQuizTotalPoints = async (quizId) => {
    const questions = await model.find({ quiz: quizId });
    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);
    await quizzesDao.updateQuizPoints(quizId, totalPoints);
  };

  return {
    fetchQuizQuestions,
    createQuizQuestion,
    updateQuizQuestion,
    deleteQuizQuestion,
    updateQuizTotalPoints
  };
}