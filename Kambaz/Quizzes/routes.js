// Kambaz/Quizzes/routes.js
// This file should be imported in your main app.js or can be merged into Courses/routes.js
import QuizzesDao from "./dao.js";
import QuizQuestionsDao from "../QuizQuestions/dao.js";
import AttemptsDao from "../Attempts/dao.js";

export default function QuizRoutes(app) {
  const quizzesDao = QuizzesDao();
  const quizQuestionsDao = QuizQuestionsDao();
  const attemptsDao = AttemptsDao();

  // ========================================
  // QUIZ MANAGEMENT ROUTES
  // ========================================

  // Get all quizzes for a course
  const findQuizzesForCourse = async (req, res) => {
    try {
      const { cid } = req.params;
      const currentUser = req.session["currentUser"];
      
      let quizzes = await quizzesDao.findQuizzesForCourse(cid);
      
      // Students should only see published quizzes
      if (currentUser && currentUser.role === "STUDENT") {
        quizzes = quizzes.filter(quiz => quiz.published);
      }
      
      res.json(quizzes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Get quiz details
  const getQuizDetails = async (req, res) => {
    try {
      const { cid, qid } = req.params;
      const quizDetails = await quizzesDao.findQuizById(cid, qid);
      
      if (quizDetails.length === 0) {
        res.status(404).json({ error: "Quiz not found" });
        return;
      }
      
      if (quizDetails.length > 1) {
        res.status(500).json({ error: "Multiple quizzes found with same ID" });
        return;
      }
      
      res.json(quizDetails[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Create new quiz (Faculty only)
  const createQuiz = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can create quizzes" });
        return;
      }
      
      const { cid, qid } = req.params;
      
      // Check if quiz already exists
      const existingQuiz = await quizzesDao.findQuizById(cid, qid);
      if (existingQuiz.length > 0) {
        res.status(400).json({ error: "Quiz with this ID already exists" });
        return;
      }
      
      const newQuiz = await quizzesDao.createQuiz(cid, qid, req.body);
      res.status(201).json(newQuiz);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Update quiz (Faculty only)
  const updateQuiz = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can update quizzes" });
        return;
      }
      
      const { cid, qid } = req.params;
      const result = await quizzesDao.updateQuiz(cid, qid, req.body);
      
      if (result.matchedCount === 0) {
        res.status(404).json({ error: "Quiz not found" });
        return;
      }
      
      res.json({ message: "Quiz updated successfully", result });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Delete quiz (Faculty only)
  const deleteQuiz = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can delete quizzes" });
        return;
      }
      
      const { cid, qid } = req.params;
      const result = await quizzesDao.deleteQuiz(cid, qid);
      
      if (result.deletedCount === 0) {
        res.status(404).json({ error: "Quiz not found" });
        return;
      }
      
      res.json({ message: "Quiz deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Publish quiz (Faculty only)
  const publishQuiz = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can publish quizzes" });
        return;
      }
      
      const { cid, qid } = req.params;
      const updatedQuiz = await quizzesDao.publishQuiz(cid, qid);
      res.json(updatedQuiz);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Unpublish quiz (Faculty only)
  const unpublishQuiz = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can unpublish quizzes" });
        return;
      }
      
      const { cid, qid } = req.params;
      const updatedQuiz = await quizzesDao.unpublishQuiz(cid, qid);
      res.json(updatedQuiz);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // ========================================
  // QUIZ QUESTIONS ROUTES
  // ========================================

  // Get all questions for a quiz
  const getQuizQuestions = async (req, res) => {
    try {
      const { qid } = req.params;
      const questions = await quizQuestionsDao.fetchQuizQuestions(qid);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Create a new question (Faculty only)
  const createQuizQuestion = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can create questions" });
        return;
      }
      
      const newQuestion = await quizQuestionsDao.createQuizQuestion(req.body);
      res.status(201).json(newQuestion);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Update a question (Faculty only)
  const updateQuizQuestion = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can update questions" });
        return;
      }
      
      const { cid, qid, questionId } = req.params;
      const result = await quizQuestionsDao.updateQuizQuestion(cid, qid, questionId, req.body);
      
      if (result.matchedCount === 0) {
        res.status(404).json({ error: "Question not found" });
        return;
      }
      
      res.json({ message: "Question updated successfully", result });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Delete a question (Faculty only)
  const deleteQuizQuestion = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      if (currentUser.role !== "FACULTY") {
        res.status(403).json({ error: "Only faculty can delete questions" });
        return;
      }
      
      const { cid, qid, questionId } = req.params;
      const result = await quizQuestionsDao.deleteQuizQuestion(cid, qid, questionId);
      
      if (result.deletedCount === 0) {
        res.status(404).json({ error: "Question not found" });
        return;
      }
      
      res.json({ message: "Question deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // ========================================
  // QUIZ ATTEMPTS ROUTES (STUDENTS)
  // ========================================

  // Submit a quiz attempt
  const createAttempt = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      
      if (!currentUser) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      
      const { cid, qid } = req.params;
      
      // Check if student can take the quiz
      const canTake = await attemptsDao.canStudentTakeQuiz(qid, currentUser._id, cid);
      if (!canTake) {
        res.status(403).json({ error: "Maximum attempts reached" });
        return;
      }
      
      // Create attempt with student ID
      const attemptData = {
        quizId: qid,
        studentId: currentUser._id,
        courseId: cid,
        answers: req.body.answers
      };
      
      const newAttempt = await attemptsDao.createAttempt(attemptData);
      res.status(201).json(newAttempt);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Get all attempts for a student on a quiz
  const fetchAttempts = async (req, res) => {
    try {
      const { cid, qid, userId } = req.params;
      const currentUser = req.session["currentUser"];
      
      // Students can only view their own attempts
      if (currentUser.role === "STUDENT" && currentUser._id !== userId) {
        res.status(403).json({ error: "Access denied" });
        return;
      }
      
      const attempts = await attemptsDao.fetchAttempts(cid, qid, userId);
      res.json(attempts);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Get latest attempt for a student on a quiz
  const fetchLatestAttempt = async (req, res) => {
    try {
      const { cid, qid, userId } = req.params;
      const currentUser = req.session["currentUser"];
      
      // Students can only view their own attempts
      if (currentUser.role === "STUDENT" && currentUser._id !== userId) {
        res.status(403).json({ error: "Access denied" });
        return;
      }
      
      const attempt = await attemptsDao.fetchLatestAttempt(cid, qid, userId);
      
      if (!attempt) {
        res.status(404).json({ error: "No attempts found" });
        return;
      }
      
      res.json(attempt);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Update an attempt (for incomplete attempts)
  const updateAttempt = async (req, res) => {
    try {
      const { cid, qid, attemptId } = req.params;
      const result = await attemptsDao.updateAttempt(cid, qid, attemptId, req.body);
      
      if (result.matchedCount === 0) {
        res.status(404).json({ error: "Attempt not found" });
        return;
      }
      
      res.json({ message: "Attempt updated successfully", result });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // ========================================
  // REGISTER ALL ROUTES
  // ========================================

  // Quiz management routes
  app.get("/api/courses/:cid/quizzes", findQuizzesForCourse);
  app.get("/api/courses/:cid/quizzes/:qid", getQuizDetails);
  app.post("/api/courses/:cid/quizzes/:qid", createQuiz);
  app.put("/api/courses/:cid/quizzes/:qid", updateQuiz);
  app.delete("/api/courses/:cid/quizzes/:qid", deleteQuiz);
  app.post("/api/courses/:cid/quizzes/:qid/publish", publishQuiz);
  app.post("/api/courses/:cid/quizzes/:qid/unpublish", unpublishQuiz);

  // Quiz questions routes
  app.get("/api/courses/:cid/quizzes/:qid/questions", getQuizQuestions);
  app.post("/api/courses/:cid/quizzes/:qid/questions", createQuizQuestion);
  app.put("/api/courses/:cid/quizzes/:qid/questions/:questionId", updateQuizQuestion);
  app.delete("/api/courses/:cid/quizzes/:qid/questions/:questionId", deleteQuizQuestion);

  // Quiz attempts routes
  app.post("/api/courses/:cid/quizzes/:qid/attempts", createAttempt);
  app.get("/api/courses/:cid/quizzes/:qid/attempts/:userId", fetchAttempts);
  app.get("/api/courses/:cid/quizzes/:qid/attempts/:userId/latest", fetchLatestAttempt);
  app.put("/api/courses/:cid/quizzes/:qid/attempts/:attemptId", updateAttempt);
}