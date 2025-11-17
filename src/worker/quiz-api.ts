import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { authMiddleware } from "@getmocha/users-service/backend";
import { logActivity } from "./mocha-auth-api";

const QuizCreateSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  creator_name: z.string().optional(),
  questions: z.array(z.object({
    question_text: z.string().min(1),
    option_a: z.string().min(1),
    option_b: z.string().min(1),
    option_c: z.string().optional(),
    option_d: z.string().optional(),
    correct_answer: z.enum(['A', 'B', 'C', 'D']),
    time_limit: z.number().min(15).max(300),
  })).min(1),
});

const GameSessionCreateSchema = z.object({
  quiz_id: z.number(),
  game_code: z.string().length(6),
  host_name: z.string().min(1),
  max_participants: z.number().min(1).max(1000).optional(),
});

const GameSessionUpdateSchema = z.object({
  status: z.enum(['waiting', 'playing', 'question', 'results', 'finished']).optional(),
  current_question: z.number().min(0).optional(),
});

const JoinSessionSchema = z.object({
  participant_name: z.string().min(1).max(50),
});

const SubmitAnswerSchema = z.object({
  participant_id: z.number(),
  question_id: z.number(),
  selected_answer: z.string(),
  response_time: z.number().min(0),
});

export const quizApi = new Hono<{ Bindings: Env }>();

// Get all quizzes (only user's own quizzes if authenticated)
quizApi.get("/quizzes", authMiddleware, async (c) => {
  try {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "User not found" }, 401);
    }
    
    const result = await c.env.DB.prepare(
      "SELECT * FROM quizzes WHERE creator_user_id = ? ORDER BY created_at DESC"
    ).bind(user.id).all();
    
    return c.json(result.results);
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    return c.json({ error: "Failed to fetch quizzes" }, 500);
  }
});

// Create quiz
quizApi.post("/quizzes", authMiddleware, zValidator("json", QuizCreateSchema), async (c) => {
  const data = c.req.valid("json");
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // Insert quiz
    const quizResult = await c.env.DB.prepare(
      `INSERT INTO quizzes (title, description, creator_name, creator_user_id, is_public, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).bind(data.title, data.description || null, data.creator_name || null, user.id, 0).run();

    if (!quizResult.success) {
      return c.json({ error: "Failed to create quiz" }, 500);
    }

    const quizId = quizResult.meta.last_row_id;

    // Insert questions
    for (let i = 0; i < data.questions.length; i++) {
      const question = data.questions[i];
      await c.env.DB.prepare(
        `INSERT INTO quiz_questions (quiz_id, question_text, option_a, option_b, option_c, option_d, 
         correct_answer, time_limit, question_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
      ).bind(
        quizId,
        question.question_text,
        question.option_a,
        question.option_b,
        question.option_c || null,
        question.option_d || null,
        question.correct_answer,
        question.time_limit,
        i + 1
      ).run();
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'quiz_create', `Created quiz: ${data.title}`);

    return c.json({ id: quizId, message: "Quiz created successfully" });
  } catch (error) {
    console.error("Error creating quiz:", error);
    return c.json({ error: "Failed to create quiz" }, 500);
  }
});

// Get quiz by ID (only if user owns it)
quizApi.get("/quizzes/:id", authMiddleware, async (c) => {
  const id = parseInt(c.req.param("id"));
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    const quiz = await c.env.DB.prepare(
      "SELECT * FROM quizzes WHERE id = ? AND creator_user_id = ?"
    ).bind(id, user.id).first();

    if (!quiz) {
      return c.json({ error: "Quiz not found" }, 404);
    }

    const questions = await c.env.DB.prepare(
      "SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY question_order"
    ).bind(id).all();

    return c.json({ quiz, questions: questions.results });
  } catch (error) {
    console.error("Error fetching quiz:", error);
    return c.json({ error: "Failed to fetch quiz" }, 500);
  }
});

// Update quiz
quizApi.put("/quizzes/:id", authMiddleware, zValidator("json", QuizCreateSchema), async (c) => {
  const id = parseInt(c.req.param("id"));
  const data = c.req.valid("json");
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // Update quiz (only if user owns it)
    const quizResult = await c.env.DB.prepare(
      `UPDATE quizzes SET title = ?, description = ?, creator_name = ?, updated_at = datetime('now')
       WHERE id = ? AND creator_user_id = ?`
    ).bind(data.title, data.description || null, data.creator_name || null, id, user.id).run();

    if (!quizResult.success || quizResult.meta.changes === 0) {
      return c.json({ error: "Quiz not found or access denied" }, 404);
    }

    // Delete existing questions
    await c.env.DB.prepare("DELETE FROM quiz_questions WHERE quiz_id = ?").bind(id).run();

    // Insert new questions
    for (let i = 0; i < data.questions.length; i++) {
      const question = data.questions[i];
      await c.env.DB.prepare(
        `INSERT INTO quiz_questions (quiz_id, question_text, option_a, option_b, option_c, option_d, 
         correct_answer, time_limit, question_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
      ).bind(
        id,
        question.question_text,
        question.option_a,
        question.option_b,
        question.option_c || null,
        question.option_d || null,
        question.correct_answer,
        question.time_limit,
        i + 1
      ).run();
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'quiz_update', `Updated quiz: ${data.title}`);

    return c.json({ message: "Quiz updated successfully" });
  } catch (error) {
    console.error("Error updating quiz:", error);
    return c.json({ error: "Failed to update quiz" }, 500);
  }
});

// Delete quiz
quizApi.delete("/quizzes/:id", authMiddleware, async (c) => {
  const id = parseInt(c.req.param("id"));
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // Get quiz title for logging
    const quiz = await c.env.DB.prepare(
      "SELECT title FROM quizzes WHERE id = ? AND creator_user_id = ?"
    ).bind(id, user.id).first();

    if (!quiz) {
      return c.json({ error: "Quiz not found or access denied" }, 404);
    }

    // Delete questions first
    await c.env.DB.prepare("DELETE FROM quiz_questions WHERE quiz_id = ?").bind(id).run();
    
    // Delete quiz
    const result = await c.env.DB.prepare(
      "DELETE FROM quizzes WHERE id = ? AND creator_user_id = ?"
    ).bind(id, user.id).run();
    
    if (!result.success || result.meta.changes === 0) {
      return c.json({ error: "Quiz not found or access denied" }, 404);
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'quiz_delete', `Deleted quiz: ${quiz.title}`);

    return c.json({ message: "Quiz deleted successfully" });
  } catch (error) {
    console.error("Error deleting quiz:", error);
    return c.json({ error: "Failed to delete quiz" }, 500);
  }
});

// Create game session
quizApi.post("/game-sessions", authMiddleware, zValidator("json", GameSessionCreateSchema), async (c) => {
  const data = c.req.valid("json");
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // Verify user owns the quiz
    const quiz = await c.env.DB.prepare(
      "SELECT title FROM quizzes WHERE id = ? AND creator_user_id = ?"
    ).bind(data.quiz_id, user.id).first();

    if (!quiz) {
      return c.json({ error: "Quiz not found or access denied" }, 404);
    }

    const result = await c.env.DB.prepare(
      `INSERT INTO game_sessions (quiz_id, game_code, host_name, current_question, status, max_participants, created_at, updated_at)
       VALUES (?, ?, ?, 0, 'waiting', ?, datetime('now'), datetime('now'))`
    ).bind(data.quiz_id, data.game_code, data.host_name, data.max_participants || 100).run();

    if (!result.success) {
      return c.json({ error: "Failed to create game session" }, 500);
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'quiz_host', `Started hosting quiz: ${quiz.title} (Code: ${data.game_code})`);

    return c.json({ id: result.meta.last_row_id, game_code: data.game_code });
  } catch (error) {
    console.error("Error creating game session:", error);
    return c.json({ error: "Failed to create game session" }, 500);
  }
});

// Get game session by ID
quizApi.get("/game-sessions/:id", async (c) => {
  const id = parseInt(c.req.param("id"));
  
  try {
    const session = await c.env.DB.prepare(
      "SELECT * FROM game_sessions WHERE id = ?"
    ).bind(id).first();

    if (!session) {
      return c.json({ error: "Session not found" }, 404);
    }

    const participants = await c.env.DB.prepare(
      "SELECT * FROM game_participants WHERE session_id = ? ORDER BY joined_at"
    ).bind(id).all();

    const quiz = await c.env.DB.prepare(
      "SELECT * FROM quizzes WHERE id = ?"
    ).bind(session.quiz_id).first();

    const questions = await c.env.DB.prepare(
      "SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY question_order"
    ).bind(session.quiz_id).all();

    return c.json({
      session,
      participants: participants.results,
      quiz,
      questions: questions.results
    });
  } catch (error) {
    console.error("Error fetching game session:", error);
    return c.json({ error: "Failed to fetch game session" }, 500);
  }
});

// Get game session by code
quizApi.get("/game-sessions/by-code/:code", async (c) => {
  const code = c.req.param("code");
  
  try {
    const session = await c.env.DB.prepare(
      "SELECT * FROM game_sessions WHERE game_code = ?"
    ).bind(code).first();

    if (!session) {
      return c.json({ error: "Session not found" }, 404);
    }

    const participants = await c.env.DB.prepare(
      "SELECT * FROM game_participants WHERE session_id = ? ORDER BY joined_at"
    ).bind(session.id).all();

    const quiz = await c.env.DB.prepare(
      "SELECT * FROM quizzes WHERE id = ?"
    ).bind(session.quiz_id).first();

    const questions = await c.env.DB.prepare(
      "SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY question_order"
    ).bind(session.quiz_id).all();

    return c.json({
      session,
      participants: participants.results,
      quiz,
      questions: questions.results
    });
  } catch (error) {
    console.error("Error fetching game session:", error);
    return c.json({ error: "Failed to fetch game session" }, 500);
  }
});

// Update game session
quizApi.patch("/game-sessions/:id", zValidator("json", GameSessionUpdateSchema), async (c) => {
  const id = parseInt(c.req.param("id"));
  const data = c.req.valid("json");
  
  try {
    const updates = [];
    const values = [];
    
    if (data.status !== undefined) {
      updates.push("status = ?");
      values.push(data.status);
    }
    
    if (data.current_question !== undefined) {
      updates.push("current_question = ?");
      values.push(data.current_question);
    }
    
    updates.push("updated_at = datetime('now')");
    values.push(id);
    
    const result = await c.env.DB.prepare(
      `UPDATE game_sessions SET ${updates.join(", ")} WHERE id = ?`
    ).bind(...values).run();
    
    if (!result.success) {
      return c.json({ error: "Session not found" }, 404);
    }

    return c.json({ message: "Session updated successfully" });
  } catch (error) {
    console.error("Error updating game session:", error);
    return c.json({ error: "Failed to update game session" }, 500);
  }
});

// Join game session
quizApi.post("/game-sessions/:id/join", zValidator("json", JoinSessionSchema), async (c) => {
  const sessionId = parseInt(c.req.param("id"));
  const data = c.req.valid("json");
  
  try {
    // Check if session exists and is accepting participants
    const session = await c.env.DB.prepare(
      "SELECT * FROM game_sessions WHERE id = ?"
    ).bind(sessionId).first();

    if (!session) {
      return c.json({ error: "Session not found" }, 404);
    }

    if (session.status !== 'waiting') {
      return c.json({ error: "Game has already started or ended" }, 400);
    }

    // Check if participant name already exists in this session
    const existingParticipant = await c.env.DB.prepare(
      "SELECT id FROM game_participants WHERE session_id = ? AND LOWER(participant_name) = LOWER(?) AND is_connected = 1"
    ).bind(sessionId, data.participant_name).first();

    if (existingParticipant) {
      return c.json({ error: "This name is already taken. Please choose a different name." }, 400);
    }

    // Check participant limit with proper count
    const participantCount = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM game_participants WHERE session_id = ? AND is_connected = 1"
    ).bind(sessionId).first();

    const currentCount = participantCount ? (participantCount.count as number) : 0;
    const maxParticipants = session.max_participants as number;

    if (currentCount >= maxParticipants) {
      return c.json({ error: "Game is full. Maximum participants reached." }, 400);
    }

    // Add participant with proper error handling
    const result = await c.env.DB.prepare(
      `INSERT INTO game_participants (session_id, participant_name, score, is_connected, joined_at, updated_at)
       VALUES (?, ?, 0, 1, datetime('now'), datetime('now'))`
    ).bind(sessionId, data.participant_name).run();

    if (!result.success) {
      console.error("Failed to insert participant:", result);
      return c.json({ error: "Failed to join session. Please try again." }, 500);
    }

    const participantId = result.meta.last_row_id;

    // Verify the participant was actually added
    const newParticipant = await c.env.DB.prepare(
      "SELECT * FROM game_participants WHERE id = ?"
    ).bind(participantId).first();

    if (!newParticipant) {
      return c.json({ error: "Failed to join session. Please try again." }, 500);
    }

    return c.json({
      id: participantId,
      session_id: sessionId,
      participant_name: data.participant_name,
      score: 0,
      is_connected: true,
      joined_at: newParticipant.joined_at
    });
  } catch (error) {
    console.error("Error joining game session:", error);
    
    // Handle specific database constraints
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      return c.json({ error: "This name is already taken. Please choose a different name." }, 400);
    }
    
    return c.json({ error: "Failed to join game session. Please try again." }, 500);
  }
});

// Submit answer
quizApi.post("/game-sessions/:id/answer", zValidator("json", SubmitAnswerSchema), async (c) => {
  const sessionId = parseInt(c.req.param("id"));
  const data = c.req.valid("json");
  
  try {
    // Get question details
    const question = await c.env.DB.prepare(
      "SELECT * FROM quiz_questions WHERE id = ?"
    ).bind(data.question_id).first();

    if (!question) {
      return c.json({ error: "Question not found" }, 404);
    }

    // Check if answer is correct
    const isCorrect = data.selected_answer === question.correct_answer;
    
    // Calculate points with speed bonus
    let points = 0;
    if (isCorrect) {
      // Base points for correct answer
      points = 1000;
      
      // Speed bonus calculation
      const timeLimit = question.time_limit as number;
      const responseTime = data.response_time;
      
      if (responseTime && timeLimit) {
        const timeRatio = responseTime / timeLimit;
        
        if (timeRatio <= 0.3) {
          // Very fast (within 30% of time limit) - bonus 500 points
          points += 500;
        } else if (timeRatio <= 0.5) {
          // Fast (within 50% of time limit) - bonus 300 points
          points += 300;
        } else if (timeRatio <= 0.7) {
          // Medium speed (within 70% of time limit) - bonus 150 points
          points += 150;
        } else if (timeRatio <= 0.85) {
          // Slow but still decent - bonus 50 points
          points += 50;
        }
        // No bonus for very slow answers (> 85% of time limit)
      }
    }

    // Record response
    await c.env.DB.prepare(
      `INSERT INTO game_responses (session_id, participant_id, question_id, selected_answer, is_correct, response_time, points_earned, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    ).bind(
      sessionId,
      data.participant_id,
      data.question_id,
      data.selected_answer,
      isCorrect ? 1 : 0,
      data.response_time,
      points
    ).run();

    // Update participant score
    await c.env.DB.prepare(
      `UPDATE game_participants 
       SET score = score + ?, updated_at = datetime('now')
       WHERE id = ?`
    ).bind(points, data.participant_id).run();

    return c.json({
      is_correct: isCorrect,
      points_earned: points,
      message: "Answer submitted successfully"
    });
  } catch (error) {
    console.error("Error submitting answer:", error);
    return c.json({ error: "Failed to submit answer" }, 500);
  }
});

// Get game session responses for analysis
quizApi.get("/game-sessions/:id/responses", async (c) => {
  const sessionId = parseInt(c.req.param("id"));
  
  try {
    const responses = await c.env.DB.prepare(`
      SELECT 
        gr.*,
        qq.question_text,
        qq.correct_answer,
        qq.question_order
      FROM game_responses gr
      JOIN quiz_questions qq ON gr.question_id = qq.id
      WHERE gr.session_id = ?
      ORDER BY gr.participant_id, qq.question_order
    `).bind(sessionId).all();

    return c.json(responses.results);
  } catch (error) {
    console.error("Error fetching responses:", error);
    return c.json({ error: "Failed to fetch responses" }, 500);
  }
});

// Get quiz sessions for specific quiz
quizApi.get("/quizzes/:id/sessions", authMiddleware, async (c) => {
  const quizId = parseInt(c.req.param("id"));
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // Verify user owns the quiz
    const quiz = await c.env.DB.prepare(
      "SELECT id FROM quizzes WHERE id = ? AND creator_user_id = ?"
    ).bind(quizId, user.id).first();

    if (!quiz) {
      return c.json({ error: "Quiz not found or access denied" }, 404);
    }

    const sessions = await c.env.DB.prepare(`
      SELECT 
        gs.*,
        (SELECT COUNT(*) FROM game_participants WHERE session_id = gs.id) as participant_count
      FROM game_sessions gs
      WHERE gs.quiz_id = ?
      ORDER BY gs.created_at DESC
    `).bind(quizId).all();

    return c.json(sessions.results);
  } catch (error) {
    console.error("Error fetching quiz sessions:", error);
    return c.json({ error: "Failed to fetch quiz sessions" }, 500);
  }
});

// Get game sessions history for user  
quizApi.get("/game-sessions/history", authMiddleware, async (c) => {
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    const sessions = await c.env.DB.prepare(`
      SELECT 
        gs.*,
        q.title as quiz_title,
        (SELECT COUNT(*) FROM game_participants WHERE session_id = gs.id) as participant_count
      FROM game_sessions gs
      JOIN quizzes q ON gs.quiz_id = q.id
      WHERE q.creator_user_id = ?
      ORDER BY gs.created_at DESC
      LIMIT 50
    `).bind(user.id).all();

    return c.json(sessions.results);
  } catch (error) {
    console.error("Error fetching sessions history:", error);
    return c.json({ error: "Failed to fetch sessions history" }, 500);
  }
});
