import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { authMiddleware } from "@getmocha/users-service/backend";
import { logActivity } from "./mocha-auth-api";

const AssessmentCreateSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  creator_name: z.string().optional(),
  assessment_type: z.enum(['participant', 'group']).default('participant'),
  max_evaluators: z.number().min(1).max(100).optional(),
  participants: z.array(z.object({
    participant_name: z.string().min(1),
    participant_order: z.number().optional(),
    group_name: z.string().optional(),
  })).min(1),
  criteria: z.array(z.object({
    criteria_name: z.string().min(1),
    criteria_description: z.string().optional(),
    weight: z.number().min(1).max(10).optional(),
  })).min(1),
});

const AssessmentUpdateSchema = z.object({
  is_active: z.boolean().optional(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
});

const EvaluationSubmitSchema = z.object({
  evaluator_name: z.string().min(1).max(100),
  evaluations: z.array(z.object({
    participant_id: z.number(),
    criteria_id: z.number(),
    rating: z.enum(['kurang', 'cukup', 'baik', 'sangat_baik']),
    notes: z.string().optional(),
  })).min(1),
});

function generateAccessToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function getRatingValue(rating: string): number {
  switch (rating) {
    case 'kurang': return 1;
    case 'cukup': return 2;
    case 'baik': return 3;
    case 'sangat_baik': return 4;
    default: return 1;
  }
}

export const assessmentApi = new Hono<{ Bindings: Env }>();

// Get all assessments (only user's own assessments if authenticated)
assessmentApi.get("/assessments", authMiddleware, async (c) => {
  try {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "User not found" }, 401);
    }
    
    const result = await c.env.DB.prepare(
      "SELECT * FROM assessments WHERE creator_user_id = ? ORDER BY created_at DESC"
    ).bind(user.id).all();
    
    return c.json(result.results);
  } catch (error) {
    console.error("Error fetching assessments:", error);
    return c.json({ error: "Failed to fetch assessments" }, 500);
  }
});

// Create assessment
assessmentApi.post("/assessments", authMiddleware, zValidator("json", AssessmentCreateSchema), async (c) => {
  const data = c.req.valid("json");
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    const accessToken = generateAccessToken();
    
    // Insert assessment
    const assessmentResult = await c.env.DB.prepare(
      `INSERT INTO assessments (title, description, creator_name, creator_user_id, access_token, assessment_type, max_evaluators, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).bind(
      data.title, 
      data.description || null, 
      data.creator_name || null,
      user.id,
      accessToken,
      data.assessment_type,
      data.max_evaluators || 10
    ).run();

    if (!assessmentResult.success) {
      return c.json({ error: "Failed to create assessment" }, 500);
    }

    const assessmentId = assessmentResult.meta.last_row_id;

    // Insert participants
    for (let i = 0; i < data.participants.length; i++) {
      const participant = data.participants[i];
      await c.env.DB.prepare(
        `INSERT INTO assessment_participants (assessment_id, participant_name, participant_order, group_name, created_at)
         VALUES (?, ?, ?, ?, datetime('now'))`
      ).bind(
        assessmentId,
        participant.participant_name,
        participant.participant_order || i + 1,
        participant.group_name || null
      ).run();
    }

    // Insert criteria
    for (let i = 0; i < data.criteria.length; i++) {
      const criteria = data.criteria[i];
      await c.env.DB.prepare(
        `INSERT INTO assessment_criteria (assessment_id, criteria_name, criteria_description, criteria_order, weight, created_at)
         VALUES (?, ?, ?, ?, ?, datetime('now'))`
      ).bind(
        assessmentId,
        criteria.criteria_name,
        criteria.criteria_description || null,
        i + 1,
        criteria.weight || 1
      ).run();
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'assessment_create', `Created assessment: ${data.title}`);

    return c.json({ 
      id: assessmentId, 
      access_token: accessToken,
      message: "Assessment created successfully" 
    });
  } catch (error) {
    console.error("Error creating assessment:", error);
    return c.json({ error: "Failed to create assessment" }, 500);
  }
});

// Get assessment by ID (only if user owns it)
assessmentApi.get("/assessments/:id", authMiddleware, async (c) => {
  const id = parseInt(c.req.param("id"));
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    const assessment = await c.env.DB.prepare(
      "SELECT * FROM assessments WHERE id = ? AND creator_user_id = ?"
    ).bind(id, user.id).first();

    if (!assessment) {
      return c.json({ error: "Assessment not found" }, 404);
    }

    const participants = await c.env.DB.prepare(
      "SELECT * FROM assessment_participants WHERE assessment_id = ? ORDER BY participant_order"
    ).bind(id).all();

    const criteria = await c.env.DB.prepare(
      "SELECT * FROM assessment_criteria WHERE assessment_id = ? ORDER BY criteria_order"
    ).bind(id).all();

    const evaluations = await c.env.DB.prepare(
      "SELECT * FROM evaluations WHERE assessment_id = ?"
    ).bind(id).all();

    return c.json({ 
      assessment, 
      participants: participants.results,
      criteria: criteria.results,
      evaluations: evaluations.results
    });
  } catch (error) {
    console.error("Error fetching assessment:", error);
    return c.json({ error: "Failed to fetch assessment" }, 500);
  }
});

// Get assessment by token (for external evaluators)
assessmentApi.get("/assessments/token/:token", async (c) => {
  const token = c.req.param("token");
  
  try {
    const assessment = await c.env.DB.prepare(
      "SELECT * FROM assessments WHERE access_token = ?"
    ).bind(token).first();

    if (!assessment) {
      return c.json({ error: "Assessment not found" }, 404);
    }

    if (!assessment.is_active) {
      return c.json({ error: "Assessment is not active" }, 403);
    }

    // Only return participants that are active for evaluation
    const participants = await c.env.DB.prepare(
      "SELECT * FROM assessment_participants WHERE assessment_id = ? AND is_active_for_evaluation = 1 ORDER BY participant_order"
    ).bind(assessment.id).all();

    const criteria = await c.env.DB.prepare(
      "SELECT * FROM assessment_criteria WHERE assessment_id = ? ORDER BY criteria_order"
    ).bind(assessment.id).all();

    return c.json({ 
      assessment, 
      participants: participants.results,
      criteria: criteria.results
    });
  } catch (error) {
    console.error("Error fetching assessment by token:", error);
    return c.json({ error: "Failed to fetch assessment" }, 500);
  }
});

// Update assessment
assessmentApi.patch("/assessments/:id", authMiddleware, zValidator("json", AssessmentUpdateSchema), async (c) => {
  const id = parseInt(c.req.param("id"));
  const data = c.req.valid("json");
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    const updates = [];
    const values = [];
    
    if (data.is_active !== undefined) {
      updates.push("is_active = ?");
      values.push(data.is_active ? 1 : 0);
    }
    
    if (data.title !== undefined) {
      updates.push("title = ?");
      values.push(data.title);
    }
    
    if (data.description !== undefined) {
      updates.push("description = ?");
      values.push(data.description);
    }
    
    updates.push("updated_at = datetime('now')");
    values.push(id);
    values.push(user.id);
    
    const result = await c.env.DB.prepare(
      `UPDATE assessments SET ${updates.join(", ")} WHERE id = ? AND creator_user_id = ?`
    ).bind(...values).run();
    
    if (!result.success || result.meta.changes === 0) {
      return c.json({ error: "Assessment not found or access denied" }, 404);
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'assessment_update', `Updated assessment (ID: ${id})`);

    return c.json({ message: "Assessment updated successfully" });
  } catch (error) {
    console.error("Error updating assessment:", error);
    return c.json({ error: "Failed to update assessment" }, 500);
  }
});

// Submit evaluation
assessmentApi.post("/assessments/token/:token/evaluate", zValidator("json", EvaluationSubmitSchema), async (c) => {
  const token = c.req.param("token");
  const data = c.req.valid("json");
  
  try {
    // Verify assessment exists and is active
    const assessment = await c.env.DB.prepare(
      "SELECT * FROM assessments WHERE access_token = ?"
    ).bind(token).first();

    if (!assessment) {
      return c.json({ error: "Assessment not found" }, 404);
    }

    if (!assessment.is_active) {
      return c.json({ error: "Assessment is not active" }, 403);
    }

    // Check if evaluator has already submitted
    const existingEvaluation = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM evaluations WHERE assessment_id = ? AND evaluator_name = ?"
    ).bind(assessment.id, data.evaluator_name).first();

    if (existingEvaluation && (existingEvaluation.count as number) > 0) {
      return c.json({ error: "You have already submitted an evaluation" }, 400);
    }

    // Insert evaluations
    for (const evaluation of data.evaluations) {
      await c.env.DB.prepare(
        `INSERT INTO evaluations (assessment_id, participant_id, criteria_id, evaluator_name, rating, rating_value, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`
      ).bind(
        assessment.id,
        evaluation.participant_id,
        evaluation.criteria_id,
        data.evaluator_name,
        evaluation.rating,
        getRatingValue(evaluation.rating),
        evaluation.notes || null
      ).run();
    }

    return c.json({ message: "Evaluation submitted successfully" });
  } catch (error) {
    console.error("Error submitting evaluation:", error);
    return c.json({ error: "Failed to submit evaluation" }, 500);
  }
});

// Get assessment results with rankings
assessmentApi.get("/assessments/:id/results", async (c) => {
  const id = parseInt(c.req.param("id"));
  
  try {
    const assessment = await c.env.DB.prepare(
      "SELECT * FROM assessments WHERE id = ?"
    ).bind(id).first();

    if (!assessment) {
      return c.json({ error: "Assessment not found" }, 404);
    }

    // Get participant scores
    const results = await c.env.DB.prepare(`
      SELECT 
        p.id,
        p.participant_name,
        p.group_name,
        p.participant_order,
        AVG(e.rating_value) as average_score,
        COUNT(DISTINCT e.evaluator_name) as evaluator_count,
        COUNT(e.id) as total_evaluations
      FROM assessment_participants p
      LEFT JOIN evaluations e ON p.id = e.participant_id AND e.assessment_id = ?
      WHERE p.assessment_id = ?
      GROUP BY p.id, p.participant_name, p.group_name, p.participant_order
      ORDER BY average_score DESC, p.participant_name ASC
    `).bind(id, id).all();

    // Get detailed evaluations for breakdown
    const detailedResults = await c.env.DB.prepare(`
      SELECT 
        p.id as participant_id,
        p.participant_name,
        c.criteria_name,
        c.weight,
        AVG(e.rating_value) as criteria_average,
        COUNT(e.id) as evaluation_count
      FROM assessment_participants p
      CROSS JOIN assessment_criteria c
      LEFT JOIN evaluations e ON p.id = e.participant_id AND c.id = e.criteria_id AND e.assessment_id = ?
      WHERE p.assessment_id = ? AND c.assessment_id = ?
      GROUP BY p.id, p.participant_name, c.id, c.criteria_name, c.weight
      ORDER BY p.participant_name, c.criteria_order
    `).bind(id, id, id).all();

    return c.json({
      assessment,
      results: results.results,
      detailed_results: detailedResults.results
    });
  } catch (error) {
    console.error("Error fetching assessment results:", error);
    return c.json({ error: "Failed to fetch assessment results" }, 500);
  }
});

// Update participant evaluation status
assessmentApi.patch("/assessments/:id/participants/:participantId", async (c) => {
  const id = parseInt(c.req.param("id"));
  const participantId = parseInt(c.req.param("participantId"));
  const { is_active_for_evaluation } = await c.req.json();
  
  try {
    const result = await c.env.DB.prepare(
      "UPDATE assessment_participants SET is_active_for_evaluation = ? WHERE id = ? AND assessment_id = ?"
    ).bind(is_active_for_evaluation ? 1 : 0, participantId, id).run();
    
    if (!result.success) {
      return c.json({ error: "Participant not found" }, 404);
    }

    return c.json({ message: "Participant status updated successfully" });
  } catch (error) {
    console.error("Error updating participant status:", error);
    return c.json({ error: "Failed to update participant status" }, 500);
  }
});

// Delete assessment
assessmentApi.delete("/assessments/:id", authMiddleware, async (c) => {
  const id = parseInt(c.req.param("id"));
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // Get assessment title for logging
    const assessment = await c.env.DB.prepare(
      "SELECT title FROM assessments WHERE id = ? AND creator_user_id = ?"
    ).bind(id, user.id).first();

    if (!assessment) {
      return c.json({ error: "Assessment not found or access denied" }, 404);
    }

    // Delete in order due to foreign keys
    await c.env.DB.prepare("DELETE FROM evaluations WHERE assessment_id = ?").bind(id).run();
    await c.env.DB.prepare("DELETE FROM assessment_criteria WHERE assessment_id = ?").bind(id).run();
    await c.env.DB.prepare("DELETE FROM assessment_participants WHERE assessment_id = ?").bind(id).run();
    
    const result = await c.env.DB.prepare(
      "DELETE FROM assessments WHERE id = ? AND creator_user_id = ?"
    ).bind(id, user.id).run();
    
    if (!result.success || result.meta.changes === 0) {
      return c.json({ error: "Assessment not found or access denied" }, 404);
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'assessment_delete', `Deleted assessment: ${assessment.title}`);

    return c.json({ message: "Assessment deleted successfully" });
  } catch (error) {
    console.error("Error deleting assessment:", error);
    return c.json({ error: "Failed to delete assessment" }, 500);
  }
});
