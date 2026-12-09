const Note = require("../models/Note");
const User = require("../models/User");
const PolicyEngine = require("../core/policies");

class NoteService {
  static async createNote(userId, noteData) {
    // 1. Obtener perfil y límites del plan del usuario
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("Usuario no encontrado.");
      error.statusCode = 404;
      throw error;
    }

    // 2. Contar notas actuales y consultar al Policy Engine
    const currentNoteCount = await Note.countByUserId(userId);
    const policyCheck = PolicyEngine.canCreateNote(user, currentNoteCount);

    if (!policyCheck.allowed) {
      const error = new Error(policyCheck.reason);
      error.statusCode = 403; // Forbidden por límite de plan
      throw error;
    }

    // 3. Crear la nota si la política lo permite
    return await Note.create({
      user_id: userId,
      ...noteData,
    });
  }

  static async getUserNotes(userId) {
    return await Note.findAllByUserId(userId);
  }

  static async getNoteById(noteId, userId) {
    const note = await Note.findById(noteId, userId);
    if (!note) {
      const error = new Error("Nota no encontrada o no pertenece al usuario.");
      error.statusCode = 404;
      throw error;
    }
    return note;
  }

  static async updateNote(noteId, userId, updateData) {
    const updated = await Note.update(noteId, userId, updateData);
    if (!updated) {
      const error = new Error("No se pudo actualizar la nota o no existe.");
      error.statusCode = 404;
      throw error;
    }
    return await Note.findById(noteId, userId);
  }

  static async deleteNote(noteId, userId) {
    const deleted = await Note.delete(noteId, userId);
    if (!deleted) {
      const error = new Error("No se pudo eliminar la nota o no existe.");
      error.statusCode = 404;
      throw error;
    }
    return true;
  }
}

module.exports = NoteService;
