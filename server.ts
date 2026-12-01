import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import BetterDatabase from "better-sqlite3";

let db: any;

async function initDB() {
  const bdb = new BetterDatabase(path.join(process.cwd(), "database.sqlite"));
  db = {
    exec: async (sql: string) => bdb.exec(sql),
    run: async (sql: string, params: any[] = []) => bdb.prepare(sql).run(...params),
    get: async (sql: string, params: any[] = []) => bdb.prepare(sql).get(...params),
    all: async (sql: string, params: any[] = []) => bdb.prepare(sql).all(...params)
  };

  await db.exec(`
    CREATE TABLE IF NOT EXISTS realtors (
      id TEXT PRIMARY KEY,
      name TEXT,
      phone TEXT,
      email TEXT,
      active INTEGER
    );

    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      date TEXT,
      time TEXT,
      address TEXT,
      clientName TEXT,
      clientPhone TEXT,
      condoName TEXT,
      keysStatus TEXT,
      pets TEXT,
      realtorId TEXT,
      reminderSent INTEGER,
      status TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS visit_events (
      id TEXT PRIMARY KEY,
      visitId TEXT,
      type TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      description TEXT
    );
  `);

  // Migrate existing data from local-db.json if realtors is empty
  const realtorsCount = await db.get("SELECT COUNT(*) as count FROM realtors");
  if (realtorsCount.count === 0) {
    const DB_FILE = path.join(process.cwd(), "local-db.json");
    if (fs.existsSync(DB_FILE)) {
      const dbJson = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
      for (const r of dbJson.realtors) {
        await db.run(
          "INSERT INTO realtors (id, name, phone, email, active) VALUES (?, ?, ?, ?, ?)",
          [r.id, r.name, r.phone, r.email, r.active ? 1 : 0]
        );
      }
      for (const v of dbJson.visits) {
        await db.run(
          `INSERT INTO visits (id, date, time, address, clientName, clientPhone, condoName, keysStatus, pets, realtorId, reminderSent, status) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [v.id, v.date, v.time, v.address, v.clientName, v.clientPhone, v.condoName, v.keysStatus, v.pets, v.realtorId, v.reminderSent ? 1 : 0, v.status]
        );
      }
    } else {
      await db.run("INSERT INTO realtors (id, name, phone, email, active) VALUES (?, ?, ?, ?, ?)", ['r1', 'João Silva', '11999999999', 'joao@moradaurbana.com.br', 1]);
      await db.run("INSERT INTO realtors (id, name, phone, email, active) VALUES (?, ?, ?, ?, ?)", ['r2', 'Maria Souza', '11988888888', 'maria@moradaurbana.com.br', 1]);
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  await initDB();

  const logVisitEvent = async (visitId: string, type: string, description: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    await db.run(
      "INSERT INTO visit_events (id, visitId, type, description) VALUES (?, ?, ?, ?)",
      [id, visitId, type, description]
    );
  };

  // Helper para chamar N8N pelo backend
  const notifyN8NLocal = async (action: string, visit: any, realtor: any) => {
    const n8nUrl = process.env.N8N_WEBHOOK_URL;
    
    if (!n8nUrl) {
      console.warn("Aviso: N8N_WEBHOOK_URL não configurado. Lembrete simulado.");
      return;
    }

    try {
      await fetch(n8nUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, visit, realtor }),
      });
      console.log(`[Backend Cron] N8N notificado com sucesso: ${action} para visita ${visit.id}`);
    } catch (error) {
      console.error("Erro ao notificar n8n pelo cron do backend:", error);
    }
  };

  // --- CRON JOB NO BACKEND (Exclusivo para checar lembretes) ---
  setInterval(async () => {
    try {
      const now = new Date();
      const visits = await db.all("SELECT * FROM visits WHERE status = 'agendada' AND reminderSent = 0");
      
      for (const visit of visits) {
        const visitDateTime = new Date(`${visit.date}T${visit.time}:00-03:00`);
        const diffInMinutes = (visitDateTime.getTime() - now.getTime()) / 60000;

        if (diffInMinutes <= 60 && diffInMinutes > 0) {
          const realtor = await db.get("SELECT * FROM realtors WHERE id = ?", [visit.realtorId]);
          notifyN8NLocal('agendamento_lembrete', { ...visit, reminderSent: true }, realtor);
          await db.run("UPDATE visits SET reminderSent = 1 WHERE id = ?", [visit.id]);
          await logVisitEvent(visit.id, 'reminder', 'Lembrete automático enviado ao cliente via n8n.');
        }
      }
    } catch (e) {
      console.error("Erro no cron:", e);
    }
  }, 60000); // Roda a cada 60 segundos
  // -------------------------------------------------------------

  // --- ROTAS DA API ---
  app.get("/api/data", async (req, res) => {
    const realtors = await db.all("SELECT * FROM realtors");
    const visits = await db.all("SELECT * FROM visits");
    res.json({
      realtors: realtors.map(r => ({ ...r, active: Boolean(r.active) })),
      visits: visits.map(v => ({ ...v, reminderSent: Boolean(v.reminderSent) }))
    });
  });

  app.post("/api/realtors", async (req, res) => {
    const newRealtor = { ...req.body, id: Math.random().toString(36).substr(2, 9), active: 1 };
    await db.run(
      "INSERT INTO realtors (id, name, phone, email, active) VALUES (?, ?, ?, ?, ?)",
      [newRealtor.id, newRealtor.name, newRealtor.phone, newRealtor.email, newRealtor.active]
    );
    res.json({ ...newRealtor, active: true });
  });

  app.put("/api/realtors/:id", async (req, res) => {
    const { name, phone, email, active } = req.body;
    await db.run(
      "UPDATE realtors SET name = COALESCE(?, name), phone = COALESCE(?, phone), email = COALESCE(?, email), active = COALESCE(?, active) WHERE id = ?",
      [name, phone, email, active !== undefined ? (active ? 1 : 0) : null, req.params.id]
    );
    res.json({ success: true });
  });

  app.delete("/api/realtors/:id", async (req, res) => {
    await db.run("DELETE FROM realtors WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  });

  app.post("/api/visits", async (req, res) => {
    const newVisit = { ...req.body, id: Math.random().toString(36).substr(2, 9), status: 'agendada', reminderSent: 0 };
    await db.run(
      `INSERT INTO visits (id, date, time, address, clientName, clientPhone, condoName, keysStatus, pets, realtorId, reminderSent, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [newVisit.id, newVisit.date, newVisit.time, newVisit.address, newVisit.clientName, newVisit.clientPhone, newVisit.condoName, newVisit.keysStatus, newVisit.pets, newVisit.realtorId, newVisit.reminderSent, newVisit.status]
    );
    
    const realtor = await db.get("SELECT * FROM realtors WHERE id = ?", [newVisit.realtorId]);
    notifyN8NLocal('agendamento_criado', { ...newVisit, reminderSent: false }, realtor);
    await logVisitEvent(newVisit.id, 'created', `Visita agendada para ${newVisit.date} às ${newVisit.time}.`);
    res.json({ ...newVisit, reminderSent: false });
  });

  app.put("/api/visits/:id", async (req, res) => {
    const visitId = req.params.id.replace(/^=/, ''); // fallback string param issues
    const updateData = req.body;
    
    const existingVisit = await db.get("SELECT * FROM visits WHERE id = ?", [visitId]);
    if (!existingVisit) {
      return res.status(404).json({ error: "Visit not found" });
    }

    const dateChanged = updateData.date !== undefined && updateData.date !== existingVisit.date;
    const timeChanged = updateData.time !== undefined && updateData.time !== existingVisit.time;
    const hasDateOrTimeChanged = dateChanged || timeChanged;
    
    const reminderSent = hasDateOrTimeChanged ? 0 : existingVisit.reminderSent;

    await db.run(
      `UPDATE visits SET 
        date = COALESCE(?, date),
        time = COALESCE(?, time),
        address = COALESCE(?, address),
        clientName = COALESCE(?, clientName),
        clientPhone = COALESCE(?, clientPhone),
        condoName = COALESCE(?, condoName),
        keysStatus = COALESCE(?, keysStatus),
        pets = COALESCE(?, pets),
        realtorId = COALESCE(?, realtorId),
        status = COALESCE(?, status),
        reminderSent = ?
       WHERE id = ?`,
      [updateData.date, updateData.time, updateData.address, updateData.clientName, updateData.clientPhone, updateData.condoName, updateData.keysStatus, updateData.pets, updateData.realtorId, updateData.status, reminderSent, visitId]
    );

    const targetVisit = await db.get("SELECT * FROM visits WHERE id = ?", [visitId]);
    
    if (hasDateOrTimeChanged) {
      const realtor = await db.get("SELECT * FROM realtors WHERE id = ?", [targetVisit.realtorId]);
      notifyN8NLocal('agendamento_modificado', { ...targetVisit, reminderSent: false }, realtor);
      await logVisitEvent(visitId, 'reschedule', `Visita reagendada para ${updateData.date} às ${updateData.time}.`);
    }

    if (updateData.status && updateData.status !== existingVisit.status) {
      await logVisitEvent(visitId, 'status_change', `Status alterado para ${updateData.status}.`);
    }

    res.json({ success: true, visit: { ...targetVisit, reminderSent: Boolean(targetVisit.reminderSent) } });
  });

  app.delete("/api/visits/:id", async (req, res) => {
    const visitToDelete = await db.get("SELECT * FROM visits WHERE id = ?", [req.params.id]);
    if (visitToDelete) {
      const realtor = await db.get("SELECT * FROM realtors WHERE id = ?", [visitToDelete.realtorId]);
      notifyN8NLocal('agendamento_cancelado', visitToDelete, realtor);
    }
    await db.run("DELETE FROM visits WHERE id = ?", [req.params.id]);
    await db.run("DELETE FROM visit_events WHERE visitId = ?", [req.params.id]);
    res.json({ success: true });
  });

  app.get("/api/visits/:id/events", async (req, res) => {
    const visitId = req.params.id.replace(/^=/, '');
    const events = await db.all("SELECT * FROM visit_events WHERE visitId = ? ORDER BY timestamp DESC", [visitId]);
    res.json(events);
  });

  // Rota para o fluxo 2 do N8N buscar as informações completas da visita pelo telefone
  app.get("/api/visits/info/:phone", async (req, res) => {
    console.log("Receiving GET /api/visits/info/:phone with phone param:", req.params.phone);
    const phoneParam = String(req.params.phone || '').replace(/\D/g, '');
    
    if (!phoneParam) {
      return res.status(400).json({ success: false, error: "Telefone inválido." });
    }

    const visits = await db.all("SELECT * FROM visits ORDER BY createdAt DESC");
    
    let foundVisit = visits.find((v: any) => {
      const vPhone = String(v.clientPhone || '').replace(/\D/g, '');
      if (!vPhone) return false;
      return phoneParam.endsWith(vPhone) || vPhone.endsWith(phoneParam);
    });

    if (!foundVisit) {
      return res.status(404).json({ success: false, error: "Nenhuma visita encontrada para este número." });
    }

    const realtor = await db.get("SELECT * FROM realtors WHERE id = ?", [foundVisit.realtorId]);

    res.json({ 
      success: true, 
      visit: {
        ...foundVisit,
        propertyAddress: foundVisit.address
      }, 
      realtor 
    });
  });

  // Rota de notificação manual pelo frontend
  app.post("/api/notify-n8n", async (req, res) => {
    const { action, visit, realtor } = req.body;
    const n8nUrl = process.env.N8N_WEBHOOK_URL;
    if (!n8nUrl) return res.json({ success: true, simulated: true });
    try {
      await fetch(n8nUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, visit, realtor }),
      });
      res.json({ success: true });
    } catch(err) {
      res.status(500).json({ error: "Erro" });
    }
  });

  // Rota de exportação
  app.get("/export-app.zip", (req, res) => {
    const zipPath = path.join(process.cwd(), "public/morada-urbana-export.zip");
    if (fs.existsSync(zipPath)) {
      res.download(zipPath);
    } else {
      res.status(404).send("Arquivo não encontrado. Por favor, gere o export primeiro.");
    }
  });

  app.get("/export-app.tar.gz", (req, res) => {
    const tarPath = path.join(process.cwd(), "public/app.tar.gz");
    if (fs.existsSync(tarPath)) {
      res.download(tarPath);
    } else {
      res.status(404).send("Arquivo não encontrado.");
    }
  });

  app.get("/export-app.b64", (req, res) => {
    const tarPath = path.join(process.cwd(), "public/app.tar.gz");
    if (fs.existsSync(tarPath)) {
      const b64 = fs.readFileSync(tarPath).toString('base64');
      res.type('text/plain').send(b64);
    } else {
      res.status(404).send("Arquivo não encontrado.");
    }
  });

  // Vite middleware development setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const numericPort = Number(PORT);
  app.listen(numericPort, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
