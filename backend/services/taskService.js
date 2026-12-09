const Task = require("../models/Task");
const User = require("../models/User");
const PolicyEngine = require("../core/policies");

class TaskService {
  static async createTask(userId, taskData) {
    // 1. Obtener perfil y límites del plan del usuario
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("Usuario no encontrado.");
      error.statusCode = 404;
      throw error;
    }

    // 2. Contar tareas actuales y consultar al Policy Engine
    const currentTaskCount = await Task.countByUserId(userId);
    const policyCheck = PolicyEngine.canCreateTask(user, currentTaskCount);

    if (!policyCheck.allowed) {
      const error = new Error(policyCheck.reason);
      error.statusCode = 403; // Forbidden por límite de plan
      throw error;
    }

    // 3. Crear la tarea si la política lo permite
    return await Task.create({
      user_id: userId,
      ...taskData,
    });
  }

  static async getUserTasks(userId) {
    return await Task.findAllByUserId(userId);
  }

  static async getTaskById(taskId, userId) {
    const task = await Task.findById(taskId, userId);
    if (!task) {
      const error = new Error("Tarea no encontrada o no pertenece al usuario.");
      error.statusCode = 404;
      throw error;
    }
    return task;
  }

  static async updateTask(taskId, userId, updateData) {
    const updated = await Task.update(taskId, userId, updateData);
    if (!updated) {
      const error = new Error("No se pudo actualizar la tarea o no existe.");
      error.statusCode = 404;
      throw error;
    }
    return await Task.findById(taskId, userId);
  }

  static async deleteTask(taskId, userId) {
    const deleted = await Task.delete(taskId, userId);
    if (!deleted) {
      const error = new Error("No se pudo eliminar la tarea o no existe.");
      error.statusCode = 404;
      throw error;
    }
    return true;
  }
}

module.exports = TaskService;
