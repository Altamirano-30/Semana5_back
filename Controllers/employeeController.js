const pool = require("../db");

// Obtener todos los empleados
exports.getAllEmployees = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        e.id,
        e.first_name,
        e.last_name,
        e.email,
        e.position,
        e.salary,
        e.country_id,
        e.hire_date,
        c.name AS country_name
      FROM public.employees e
      LEFT JOIN public.country c
        ON e.country_id = c.id
      ORDER BY e.id
    `);

    return res.json(result.rows);
  } catch (error) {
    console.error("Error al obtener los empleados:", error);
    return res.status(500).json({ error: "Error al obtener los empleados" });
  }
};

// Obtener un empleado por ID
exports.getEmployeeById = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT 
        e.id,
        e.first_name,
        e.last_name,
        e.email,
        e.position,
        e.salary,
        e.country_id,
        e.hire_date,
        c.name AS country_name
      FROM public.employees e
      LEFT JOIN public.country c
        ON e.country_id = c.id
      WHERE e.id = $1
      `,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Empleado no encontrado" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error("Error al obtener el empleado:", error);
    return res.status(500).json({ error: "Error al obtener el empleado" });
  }
};

// Crear un nuevo empleado
exports.createEmployee = async (req, res) => {
  const {
    first_name,
    last_name,
    email,
    position,
    salary,
    country_id,
    hire_date,
  } = req.body;

  if (!first_name || !last_name || !email) {
    return res.status(400).json({
      error: "Nombre, apellido y correo son obligatorios",
    });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO public.employees
      (first_name, last_name, email, position, salary, country_id, hire_date)
      VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_DATE))
      RETURNING *
      `,
      [
        first_name,
        last_name,
        email,
        position || null,
        salary || null,
        country_id || null,
        hire_date || null,
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error al crear el empleado:", error);
    return res.status(500).json({ error: "Error al crear el empleado" });
  }
};

// Actualizar un empleado
exports.updateEmployee = async (req, res) => {
  const employeeId = req.params.id;

  const {
    first_name,
    last_name,
    email,
    position,
    salary,
    country_id,
    hire_date,
  } = req.body;

  if (!first_name || !last_name || !email) {
    return res.status(400).json({
      error: "Nombre, apellido y correo son obligatorios",
    });
  }

  try {
    const check = await pool.query(
      "SELECT 1 FROM public.employees WHERE id = $1",
      [employeeId]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ error: "Empleado no encontrado" });
    }

    const updateResult = await pool.query(
      `
      UPDATE public.employees
      SET first_name = $1,
          last_name = $2,
          email = $3,
          position = $4,
          salary = $5,
          country_id = $6,
          hire_date = $7
      WHERE id = $8
      RETURNING *
      `,
      [
        first_name,
        last_name,
        email,
        position || null,
        salary || null,
        country_id || null,
        hire_date || null,
        employeeId,
      ]
    );

    return res.json(updateResult.rows[0]);
  } catch (error) {
    console.error("Error al actualizar el empleado:", error);
    return res.status(500).json({ error: "Error al actualizar el empleado" });
  }
};

// Eliminar un empleado
exports.deleteEmployee = async (req, res) => {
  const employeeId = req.params.id;

  try {
    const check = await pool.query(
      "SELECT 1 FROM public.employees WHERE id = $1",
      [employeeId]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ error: "Empleado no encontrado" });
    }

    await pool.query("DELETE FROM public.employees WHERE id = $1", [employeeId]);

    return res.json({ message: "Empleado eliminado con éxito" });
  } catch (error) {
    console.error("Error al eliminar el empleado:", error);
    return res.status(500).json({ error: "Error al eliminar el empleado" });
  }
};