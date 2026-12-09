const Expense = require("../models/Expense");
const User = require("../models/User");
const PolicyEngine = require("../core/policies");

class ExpenseService {
  /**
   * Registra un nuevo gasto asociado a una categoría global.
   */
  static async createExpense(userId, expenseData) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("Usuario no encontrado.");
      error.statusCode = 404;
      throw error;
    }

    return await Expense.create({
      user_id: userId,
      ...expenseData,
    });
  }

  /**
   * Obtiene todos los gastos de un usuario con el nombre de su categoría.
   */
  static async getUserExpenses(userId) {
    return await Expense.findAllByUserId(userId);
  }

  /**
   * Obtiene un gasto específico validando que pertenezca al usuario.
   */
  static async getExpenseById(expenseId, userId) {
    const expense = await Expense.findById(expenseId, userId);
    if (!expense) {
      const error = new Error("Gasto no encontrado o no pertenece al usuario.");
      error.statusCode = 404;
      throw error;
    }
    return expense;
  }

  /**
   * Actualiza un gasto existente.
   */
  static async updateExpense(expenseId, userId, updateData) {
    const updated = await Expense.update(expenseId, userId, updateData);
    if (!updated) {
      const error = new Error("No se pudo actualizar el gasto o no existe.");
      error.statusCode = 404;
      throw error;
    }
    return await Expense.findById(expenseId, userId);
  }

  /**
   * Elimina un gasto.
   */
  static async deleteExpense(expenseId, userId) {
    const deleted = await Expense.delete(expenseId, userId);
    if (!deleted) {
      const error = new Error("No se pudo eliminar el gasto o no existe.");
      error.statusCode = 404;
      throw error;
    }
    return true;
  }

  /**
   * Calcula métricas y resumen financiero (Protegido por el Policy Engine según el plan).
   */
  static async getExpenseAnalytics(userId) {
    // 1. Verificar permisos del plan en el Policy Engine
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("Usuario no encontrado.");
      error.statusCode = 404;
      throw error;
    }

    const policyCheck = PolicyEngine.canAccessAdvancedAnalytics(user);
    if (!policyCheck.allowed) {
      const error = new Error(policyCheck.reason);
      error.statusCode = 403; // Forbidden por plan
      throw error;
    }

    // 2. Procesar agrupación de gastos por categoría
    const expenses = await Expense.findAllByUserId(userId);

    const totalSpent = expenses.reduce(
      (sum, item) => sum + parseFloat(item.amount),
      0,
    );

    const byCategory = expenses.reduce((acc, item) => {
      const category = item.category_name;
      if (!acc[category]) {
        acc[category] = 0;
      }
      acc[category] += parseFloat(item.amount);
      return acc;
    }, {});

    return {
      totalSpent: Number(totalSpent.toFixed(2)),
      transactionCount: expenses.length,
      byCategory,
    };
  }
}

module.exports = ExpenseService;
