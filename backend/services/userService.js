const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

class UserService {
  /**
   * Registra un nuevo usuario en el sistema con contraseña encriptada.
   * @param {*} param0
   * @returns
   */
  static async registerUser({
    name,
    email,
    password,
    role = "user",
    plan_id = 1,
  }) {
    // 1. Verificar si el correo ya esta registrado.
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      const error = new Error("El correo Electrónico ya esta registrado.");
      error.statusCode = 409; // Conflict
      throw error;
    }

    // 2. Encriptar la contraseña
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 3. Crear usuario en la base de datos.
    const newUser = await User.create({
      name,
      email,
      password_hash,
      role,
      plan_id,
    });

    return newUser;
  }
  /**
   * Autentica un usuario y genera su token JWT
   * @param {*} param0
   * @returns
   */
  static async loginUser({ email, password }) {
    // 1. Buscar usuario por correo (incluye password_hash y datos del plan)
    const user = await User.findByEmail(email);
    if (!user) {
      const error = new Error("Credenciales invalidas");
      error.statusCode = 401; // Unauthorized
      throw error;
    }

    // 2. Comparar contraseña
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const error = new Error("Credenciales invalidas");
      error.statusCode = 401; // Unauthorized
      throw error;
    }

    // 3. Generar token JWT
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      plan_id: user.plan_id,
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || "super_pro_me_secret_key",
      { expiresIn: "24h" },
    );

    // 4. Retornar datos seguros (sin password_hash) y el token
    const { password_hash, ...safeUser } = user;
    return {
      user: safeUser,
      token,
    };
  }

  /**
   * Obtiene el perfil completo del usuario junto con los limites de su plan.
   * @param {*} userId
   * @returns
   */

  static async getUserProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("Usuario no encontrado");
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  /**
   * Actualiza los datos o el plan de suscripción de un usuario.
   * @param {*} userId
   * @param {*} updateData
   * @returns
   */

  static async updateUser(userId, updateData) {
    const updated = await User.update(userId, updateData);
    if (!updated) {
      const error = new Error(
        "No se pudo actualizar el usuario o no existe el usuario",
      );
      error.statusCode = 404;
      throw error;
    }
    return await User.findById(userId);
  }

  /**
   * Elimina una cuenta de usuario.
   * @param {*} userId
   * @returns
   */

  static async deleteUser(userId) {
    const deleted = await User.delete(userId);
    if (!deleted) {
      const error = new Error("No se pudo eliminar el usuario o no existe.");
      error.statusCode = 404;
      throw error;
    }
    return true;
  }
}

module.exports = UserService;
