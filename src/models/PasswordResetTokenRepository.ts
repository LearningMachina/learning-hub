import {
  PasswordResetToken,
  PasswordResetTokenJoinUser,
} from "@/models/entities/PasswordResetToken";
import connectionPool from "@/libs/db/db";

const pool = await connectionPool.connect();

export async function fetchPasswordResetTokens() {
  try {
    const rst = await pool.query(`
      SELECT * FROM password_reset_tokens
      ORDER BY created_at DESC
      `);
    const data = <PasswordResetToken[]>rst.rows;
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch reset tokens.");
  }
}

export async function fetchPasswordResetTokensForUser(id: number | null) {
  if (!id) id = 0;

  try {
    const rst = await pool.query(`
      SELECT * FROM password_reset_tokens
      WHERE user_id = '${id}'
      ORDER BY created_at DESC
      `);

    const data = <PasswordResetToken[]>rst.rows;
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch reset tokens.");
  }
}

export async function fetchPasswordResetTokenById(id: number) {
  try {
    const data = await pool.query<PasswordResetToken[]>(`
      SELECT * FROM password_reset_tokens
      WHERE id = '${id}';
    `);

    return data.rows[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch reset token.");
  }
}

export async function fetchPasswordResetTokenByToken(token: string) {
  try {
    const data = await pool.query<PasswordResetToken[]>(`
      SELECT * FROM password_reset_tokens
      WHERE token = '${token}';
    `);

    return data.rows[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch reset token.");
  }
}

export async function fetchPasswordResetTokenJoinUserById(id: number) {
  try {
    const data = await pool.query<PasswordResetTokenJoinUser[]>(`
      SELECT * FROM password_reset_tokens
      JOIN users ON password_reset_tokens.user_id = users.id_user
      WHERE password_reset_tokens.id = '${id}';
    `);

    return data.rows[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch reset token.");
  }
}

export async function savePasswordResetToken(entity: PasswordResetToken) {
  if (entity.id === "") {
    try {
      await pool.query(`
        INSERT INTO password_reset_tokens (user_id, token, expires_at, created_at)
        VALUES ('${entity.user_id}', '${entity.token}', '${entity.expires_at.toISOString()}', '${entity.created_at.toISOString()}')
      `);
    } catch (error) {
      // We'll log the error to the console for now
      console.error(error);
      return {
        message: "Database Error: Failed to Create Reset Token.",
      };
    }
  } else {
    try {
      await pool.query(`
        UPDATE password_reset_tokens
        SET user_id = '${entity.user_id}', token = '${entity.token}', expires_at = '${entity.expires_at}', created_at = '${entity.created_at}'
        WHERE id = ${entity.id}
      `);
    } catch (error) {
      // We'll log the error to the console for now
      console.error(error);
      return {
        message: "Database Error: Failed to Update Reset Token.",
      };
    }
  }
}

export async function deletePasswordResetToken(id: number) {
  await pool.query(`DELETE FROM password_reset_tokens WHERE id = '${id}'`);
}

export async function deletePasswordResetTokenByToken(token: string) {
  await pool.query(
    `DELETE FROM password_reset_tokens WHERE token = '${token}'`,
  );
}

export async function countPasswordResetTokens() {
  try {
    const total = await pool.query(
      `SELECT count(*) FROM password_reset_tokens`,
    );

    return total.rows[0].count;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch reset tokens.");
  }
}
