// Kambaz/Quizzes/dao.js
import model from "./model.js";
import { v4 as uuidv4 } from "uuid";

export default function QuizzesDao() {
  
  // Find all quizzes for a specific course
  const findQuizzesForCourse = async (courseId) => {
    const quizzes = await model.find({ course: courseId });
    return quizzes;
  };

  // Find a specific quiz by ID
  const findQuizById = async (courseId, quizId) => {
    const quiz = await model.find({ _id: quizId, course: courseId });
    return quiz;
  };

  // Create a new quiz
  const createQuiz = async (courseId, quizId, quizData) => {
    const newQuiz = {
      ...quizData,
      _id: quizId || uuidv4(),
      course: courseId,
      published: false, // Default unpublished
      points: 0 // Will be calculated from questions
    };
    const created = await model.create(newQuiz);
    return created;
  };

  // Update an existing quiz
  const updateQuiz = async (courseId, quizId, updatedQuizData) => {
    const result = await model.updateOne(
      { _id: quizId, course: courseId },
      { $set: updatedQuizData }
    );
    return result;
  };

  // Delete a quiz
  const deleteQuiz = async (courseId, quizId) => {
    const result = await model.deleteOne({ _id: quizId, course: courseId });
    return result;
  };

  // Publish a quiz (make it visible to students)
  const publishQuiz = async (courseId, quizId) => {
    const quiz = await model.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz not found");
    }
    await model.updateOne(
      { _id: quizId, course: courseId },
      { $set: { published: true } }
    );
    return await model.findById(quizId);
  };

  // Unpublish a quiz (hide from students)
  const unpublishQuiz = async (courseId, quizId) => {
    const quiz = await model.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz not found");
    }
    await model.updateOne(
      { _id: quizId, course: courseId },
      { $set: { published: false } }
    );
    return await model.findById(quizId);
  };

  // Update quiz points (called when questions are added/removed/updated)
  const updateQuizPoints = async (quizId, totalPoints) => {
    const result = await model.updateOne(
      { _id: quizId },
      { $set: { points: totalPoints } }
    );
    return result;
  };

  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    publishQuiz,
    unpublishQuiz,
    updateQuizPoints
  };
}