const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const session = require("express-session");
const bcrypt = require("bcryptjs");

const app = express();

/* =====================================
   MIDDLEWARE
===================================== */

app.use(express.json());

app.get("/", (req, res) => {
  res.send("API WORKING");
});

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true, // 👈 Required to accept connection identifiers from Axios
  })
);

app.use(
  session({
    secret: "hrms_secret_key",
    resave: false,
    saveUninitialized: false,
    rolling: true,

    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: "lax",

      // ⬇️ CHANGE ONLY THIS
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

/* =====================================
   DATABASE CONNECTION
===================================== */

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "hrms",
});


db.connect((err) => {
  if (err) console.error("DB Error:", err);
  else console.log("MySQL Connected");
});

/* =====================================
   AUTH MIDDLEWARE
===================================== */

const checkAuth = (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

/* =====================================
   REGISTER
===================================== */

app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const hash = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (username, password) VALUES (?, ?)",
      [username, hash],
      (err) => {
        if (err) return res.status(500).json(err);
        return res.json({ message: "User Registered Successfully" });
      }
    );
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* =====================================
   LOGIN
===================================== */

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const sql = `
    SELECT u.*, e.empfirstname, e.emplastname, e.empemail 
    FROM users u
    LEFT JOIN employee e ON u.employee_id = e.employee_id
    WHERE u.username=?
  `;

  db.query(sql, [username], async (err, rows) => {
    if (err) return res.status(500).json(err);
    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);

    if (!valid)
      return res.status(401).json({ message: "Wrong password" });

    req.session.user = {
      id: user.user_id,
      username: user.username,
      employee_id: user.employee_id,
      firstname: user.empfirstname,
      lastname: user.emplastname,
    };

    return res.json({ message: "Login success", user: req.session.user });
  });
});

/* =====================================
   LOGOUT
===================================== */

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    return res.json({ message: "Logged out" });
  });
});

/* =====================================
   CURRENT USER
===================================== */

app.get("/me", (req, res) => {
  if (!req.session.user)
    return res.status(401).json({ message: "Not logged in" });

  return res.json(req.session.user);
});

/* =====================================
   USERS
===================================== */

app.get("/users", checkAuth, (req, res) => {
  db.query("SELECT user_id, username FROM users", (err, rows) => {
    if (err) return res.status(500).json(err);
    return res.json(rows);
  });
});

/* =====================================
   EMPLOYEE CRUD
===================================== */

app.post("/employees", checkAuth, (req, res) => {
  const {
    empfirstname,
    emplastname,
    empgender,
    empdateofbirth,
    empemail,
    emptelephone,
    empaddress,
    emphiredate,
    empstatus,
    department_id,
    position_id,
  } = req.body;

  if (!empfirstname || !emplastname || !empemail || !emphiredate) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sql = `
    INSERT INTO employee 
    (empfirstname, emplastname, empgender, empdateofbirth, empemail, emptelephone, empaddress, emphiredate, empstatus, department_id, position_id) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    empfirstname,
    emplastname,
    empgender,
    empdateofbirth || null, // Guard clause against broken date castings
    empemail,
    emptelephone,
    empaddress,
    emphiredate || null,
    empstatus,
    department_id, // Receives clean integers or explicit JavaScript nulls
    position_id,
  ];

  db.query(sql, values, (err) => {
    if (err) {
      console.error("EMPLOYEE INSERT ERROR:", err);
      return res.status(500).json({
        message: "Database insertion script execution failed.",
        error: err.message,
      });
    }
    return res.json({ message: "Employee added successfully" });
  });
});

app.get("/employees", checkAuth, (req, res) => {
  const sql = `
    SELECT e.*, d.departmentname, p.posname 
    FROM employee e
    LEFT JOIN department d ON e.department_id=d.department_id
    LEFT JOIN positions p ON e.position_id=p.position_id
    ORDER BY e.employee_id DESC
  `;

  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json(err);
    return res.json(rows);
  });
});


app.get("/employees/:id", checkAuth, (req, res) => {
  db.query(
    "SELECT * FROM employee WHERE employee_id=?",
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      return res.json(rows[0]);
    }
  );
});

app.put("/employees/:id", checkAuth, (req, res) => {
  const sql = `
    UPDATE employee SET 
    empfirstname=?, emplastname=?, empgender=?, empdateofbirth=?, empemail=?, 
    emptelephone=?, empaddress=?, emphiredate=?, empstatus=?, department_id=?, position_id=? 
    WHERE employee_id=?
  `;

  const {
    empfirstname, emplastname, empgender, empdateofbirth,
    empemail, emptelephone, empaddress, emphiredate,
    empstatus, department_id, position_id,
  } = req.body;

  db.query(
    sql,
    [
      empfirstname, 
      emplastname, 
      empgender, 
      empdateofbirth || null,
      empemail, 
      emptelephone, 
      empaddress, 
      emphiredate || null,
      empstatus, 
      department_id === "" ? null : department_id, 
      position_id === "" ? null : position_id, 
      req.params.id
    ],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Updated" });
    }
  );
});

app.delete("/employees/:id", checkAuth, (req, res) => {
  db.query(
    "DELETE FROM employee WHERE employee_id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Deleted" });
    }
  );
});

/* =====================================
   DEPARTMENTS
===================================== */

app.post("/departments", checkAuth, (req, res) => {
  db.query(
    "INSERT INTO department(departmentname) VALUES(?)",
    [req.body.departmentname],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Added" });
    }
  );
});

app.get("/departments", checkAuth, (req, res) => {
  db.query("SELECT * FROM department", (err, rows) => {
    if (err) return res.status(500).json(err);
    return res.json(rows);
  });
});

app.put("/departments/:id", checkAuth, (req, res) => {
  db.query(
    "UPDATE department SET departmentname=? WHERE department_id=?",
    [req.body.departmentname, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Updated" });
    }
  );
});

app.delete("/departments/:id", checkAuth, (req, res) => {
  db.query(
    "DELETE FROM department WHERE department_id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Deleted" });
    }
  );
});

/* =====================================
   POSITIONS
===================================== */

app.post("/positions", checkAuth, (req, res) => {
  db.query(
    "INSERT INTO positions(posname,requiredqualification) VALUES(?,?)",
    [req.body.posname, req.body.requiredqualification],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Added" });
    }
  );
});

app.get("/positions", checkAuth, (req, res) => {
  db.query("SELECT * FROM positions", (err, rows) => {
    if (err) return res.status(500).json(err);
    return res.json(rows);
  });
});

app.put("/positions/:id", checkAuth, (req, res) => {
  db.query(
    "UPDATE positions SET posname=?, requiredqualification=? WHERE position_id=?",
    [req.body.posname, req.body.requiredqualification, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Updated" });
    }
  );
});

app.delete("/positions/:id", checkAuth, (req, res) => {
  db.query(
    "DELETE FROM positions WHERE position_id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      return res.json({ message: "Deleted" });
    }
  );
});

/* =====================================
   REPORTS (PROTECTED)
===================================== */

app.get("/reports/daily", checkAuth, (req, res) => {
  db.query(
    "SELECT * FROM employee WHERE DATE(emphiredate)=CURDATE()",
    (err, rows) => {
      if (err) return res.status(500).json(err);
      return res.json(rows);
    }
  );
});

app.get("/reports/monthly", checkAuth, (req, res) => {
  db.query(
    "SELECT * FROM employee WHERE MONTH(emphiredate)=MONTH(CURDATE())",
    (err, rows) => {
      if (err) return res.status(500).json(err);
      return res.json(rows);
    }
  );
});

app.get("/reports/yearly", checkAuth, (req, res) => {
  db.query(
    "SELECT * FROM employee WHERE YEAR(emphiredate)=YEAR(CURDATE())",
    (err, rows) => {
      if (err) return res.status(500).json(err);
      return res.json(rows);
    }
  );
});

app.get("/reports/on-leave", checkAuth, (req, res) => {
  const sql = `
    SELECT e.*, d.departmentname, p.posname
    FROM employee e
    LEFT JOIN department d
      ON e.department_id = d.department_id
    LEFT JOIN positions p
      ON e.position_id = p.position_id
    WHERE e.empstatus = 'On Leave'
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json(err);
    }

    res.json(rows);
  });
});

/* =====================================
   SERVER
===================================== */

app.listen(5000, () => {
  console.log("Server running on port 5000");
});