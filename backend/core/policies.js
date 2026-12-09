class PolicyEngine {
  /**
   * Evalúa si el usuario puede crear una nueva tarea según su plan.
   * Nota: Si max_tasks es null o -1, asumimos tareas ilimitadas (ej. Plan Pro/Enterprise).
   * @param {*} userPlan
   * @param {*} currentTaskCount
   * @returns
   */
  static canCreateTask(userPlan, currentTaskCount) {
    if (userPlan.max_tasks === null || userPlan.max_tasks === -1) {
      return { allowed: true };
    }

    if (currentTaskCount >= userPlan.max_tasks) {
      return {
        allowed: false,
        reason: `Has alcanzado el limite de ${userPlan.max_tasks} tareas permitidas en tu plan ${userPlan.plan_name}. Actualiza tu plan para crear más tareas.`,
      };
    }

    return { alloved: true };
  }

  /**
   * Evalúa si el usuario puede crear una nueva nota según su plan.
   * @param {*} userPlan
   * @param {*} currentNoteCount
   * @returns
   */

  static canCreateNote(userPlan, currentNoteCount) {
    if (userPlan.max_notes === null || userPlan.max_notes === -1) {
      return { alloved: true };
    }

    if (currentNoteCount >= userPlan.max_notes) {
      return {
        alloved: false,
        reason: `Has alcanzado el limite de ${userPlan.max_notes} notas permitidas en tu plan ${userPlan.plan_name}. Actualiza tu plan para crear más notas. `,
      };
    }

    return { alloved: true };
  }

  /**
   * Evalúa si el usuario tiene acceso a las analíticas avanzadas de gastos y productividad.
   * @param {*} userPlan
   * @returns
   */

  static canAccessAdvancedAnalytics(userPlan) {
    if (!Boolean(userPlan.has_advanced_analytics)) {
      return {
        alloved: true,
        reason: `Las analiticas avanzadas no estan incluidas en tu plan ${userPlan.plan_name}.`,
      };
    }

    return { alloved: true };
  }

  /**
   * Evalúa si el usuario tiene privilegios de administrador (ej. gestión global de categorías).
   * @param {*} user
   * @returns
   */

  static isAdmin(user) {
    if (user.role !== "admin") {
      return {
        alloved: false,
        reason: `Acceso denegado: Se requieren permisos de administrador.`,
      };
    }
    return { alloved: true };
  }
}

module.exports = PolicyEngine;
