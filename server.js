const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from the "public" directory
// app.use(express.static(path.join(__dirname, "public")));

// MySQL database connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "password",
    database: "electricitymanagementsystem"
});

// Connect to the database
db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err);
        return;
    }
    console.log("Connected to MySQL database.");
});

app.get("/" , (req,res) => {
    res.sendFile(path.join(__dirname,"index.html"))
})

app.get("/home.html" , (req,res) => {
    res.sendFile(path.join(__dirname,"home.html"))
})

app.get("/bill.html" , (req,res) => {
    res.sendFile(path.join(__dirname,"bill.html"))
})

app.get("/payment.html" , (req,res) => {
    res.sendFile(path.join(__dirname,"payment.html"))
})

// Login as User route
app.post("/api/login/user", (req, res) => {
    const { k_number, password } = req.body;
    console.log(req.body);
    

    const query = "SELECT * FROM customers WHERE k_number = ? AND password = ?";
    db.query(query, [k_number, password], (err, results) => {
        if (err) {
            console.error("Error executing query:", err);
            return res.status(500).json({ success: false, message: "Database error" });
        }

        if (results.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false, message: "Invalid credentials" });
        }
    });
});

// Login as Staff route
app.post("/api/login/staff", (req, res) => {
    const { email, password } = req.body;
    

    const query = "SELECT * FROM staff WHERE email = ? AND password = ?";
    db.query(query, [email, password], (err, results) => {
        if (err) {
            console.error("Error executing query:", err);
            return res.status(500).json({ success: false, message: "Database error" });
        }

        if (results.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false, message: "Invalid credentials" });
        }
    });
});

app.post("/submitComplaint", (req, res) => {
    const { complaint_type, description } = req.body;

    const sql = "INSERT INTO complaints (complaint_type, description) VALUES (?, ?)";
    db.query(sql, [complaint_type, description], (err, result) => {
        if (err) {
            console.error("Error inserting complaint:", err);
            res.status(500).send("Failed to submit complaint");
        } else {
            res.send("Complaint submitted successfully");
        }
    });
});

app.post("/submitConnectionRequest", (req, res) => {
    const { name, contact, email, state, district, address, pincode } = req.body;

    const sql = `
        INSERT INTO connectionrequest (name, contact, email, state, district, address, pincode) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    db.query(sql, [name, contact, email, state, district, address, pincode], (err, result) => {
        if (err) {
            console.error("Error inserting connection request:", err);
            res.status(500).send("Failed to submit connection request");
        } else {
            res.send("Connection request submitted successfully");
        }
    });
});

app.get('/api/customers/:k_number', (req, res) => {
    const kNumber = req.params.k_number;
    db.query('SELECT name, k_number FROM customers WHERE k_number = ?', [kNumber], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (result.length > 0) {
            res.json(result[0]);
        } else {
            res.status(404).json({ error: 'Customer not found' });
        }
    });
});

app.get('api/bills' , (req , res) => {
    const sql = `select * from bills`;
    db.query(sql , (err , result) => {
        if(err) console.log("ERROR");
        else {
            console.log(result);
            res.json(result)
        };
    })
})

app.get('/payMethod.html' , (req , res) => {
    res.sendFile(path.join(__dirname,"payMethod.html"))
})


app.get("/index1.html", (req, res) => {
    // console.log(__dirname);
  
    res.sendFile(__dirname + "/index1.html");
  });
  app.get("/meterreader", (req, res) => {
    console.log(__dirname);
    res.sendFile(__dirname + "/public/meterreader.html");
  });
  
  app.get("/connectionrequest", (req, res) => {
    console.log(__dirname);
  
    res.sendFile(__dirname + "/public/connectionrequest.html");
  });
  
  app.get("/recentconnection", (req, res) => {
    console.log(__dirname);
  
    res.sendFile(__dirname + "/public/recentconnection.html");
  });
  
  app.get("/complaints", (req, res) => {
    console.log(__dirname);
  
    res.sendFile(__dirname + "/public/complain/complaints.html");
  });
  
  app.get("/complaints/data", (req, res) => {
    const query =
      "SELECT complaint_id , k_number, type, description, complaint_date FROM complaints ORDER BY complaint_date DESC";
    db.query(query, (err, results) => {
      if (err) {
        console.error("Error fetching complaints:", err);
        res.status(500).send("Error fetching complaints");
        return;
      }
      res.json(results);
    });
  });
  
  app.post("/complaints/:id/status", (req, res) => {
    const complaintId = parseInt(req.params.id);
    const { status } = req.body;
  
    console.log(req.body);
  
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
  
    console.log("Complaint ID:", complaintId);
    console.log("Status:", status);
  
    // Update the complaint status
    if (status.toLowerCase() === "resolved") {
      // Fetch complaint details before deletion
      const fetchQuery = "SELECT * FROM complaints WHERE complaint_id = ?";
      db.query(fetchQuery, [complaintId], (err, result) => {
        if (err) {
          console.error("Error fetching complaint:", err);
          return res.status(500).json({ error: "Error fetching complaint" });
        }
  
        if (result.length === 0) {
          return res.status(404).json({ error: "Complaint not found" });
        }
  
        const complaintDetails = result[0];
  
        // Insert into resolved_complaints table
        const insertQuery = `
          INSERT INTO resolved_complaints 
          (complaint_id, complaint_type, k_number, complaint_date) 
          VALUES (?, ?, ?, ?)
        `;
        db.query(
          insertQuery,
          [
            complaintDetails.complaint_id,
            complaintDetails.complaint_type,
            complaintDetails.k_number,
            complaintDetails.complaint_date,
          ],
          (err, insertResult) => {
            if (err) {
              console.error("Error inserting into resolved_complaints:", err);
              return res
                .status(500)
                .json({ error: "Error saving resolved complaint" });
            }
  
            console.log("Complaint moved to resolved_complaints:", insertResult);
  
            // Delete from complaints table
            const deleteQuery = "DELETE FROM complaints WHERE complaint_id = ?";
            db.query(deleteQuery, [complaintId], (err, deleteResult) => {
              if (err) {
                console.error("Error deleting complaint:", err);
                return res
                  .status(500)
                  .json({ error: "Error deleting complaint" });
              }
  
              if (deleteResult.affectedRows === 0) {
                return res
                  .status(404)
                  .json({ error: "Complaint not found for deletion" });
              }
  
              console.log("Complaint deleted successfully:", deleteResult);
              return res.json({
                message:
                  "Complaint resolved and moved to resolved_complaints table",
              });
            });
          }
        );
      });
    } else {
      // Update status if not resolved
      const updateQuery =
        "UPDATE complaints SET status = ? WHERE complaint_id = ?";
      db.query(updateQuery, [status, complaintId], (err, updateResult) => {
        if (err) {
          console.error("Error updating complaint status:", err);
          return res.status(500).json({ error: "Error updating status" });
        }
  
        if (updateResult.affectedRows === 0) {
          return res.status(404).json({ error: "Complaint not found" });
        }
  
        console.log("Complaint updated successfully:", updateResult);
        return res.json({ message: "Complaint status updated successfully" });
      });
    }
  });
  
  ////////////////////
  app.post("/submitmeterreading", async (req, res) => {
    const { billNumber, meterReading, unitsConsumed } = req.body;
    let kNumber = billNumber;
    console.log(req.body);
  
    if (!kNumber || !meterReading || !unitsConsumed) {
      console.log("Error");
    }
  
    // Fetch the last reading and meter details from the readings table
    const fetchReadingQuery = `
      SELECT last_total_reading_unit_count, last_reading_date, meter_number
      FROM readings
      WHERE k_number = ?
    `;
  
    db.query(fetchReadingQuery, [kNumber], async (err, results) => {
      if (err) {
        console.error("Error fetching data from readings table:", err);
        return res
          .status(500)
          .json({ error: "Database error while fetching reading data." });
      }
      
      if (results.length === 0) {
        return res
          .status(404)
          .json({ error: "K Number not found in readings table." });
      }
  
      const { last_total_reading_unit_count, last_reading_date, meter_number } =
        results[0];
      const lastTotalUnitCount = parseFloat(last_total_reading_unit_count || 0);
      const lastReadingDate = new Date(last_reading_date);
      const currentDate = new Date();
  
      const unitsUsed = unitsConsumed - lastTotalUnitCount;
  
      if (unitsUsed < 0) {
        return res.status(400).json({
          error: "Units consumed cannot be less than the last recorded reading.",
        });
      }
  
      // Update the readings table
      const updateReadingsQuery = `
        UPDATE readings
        SET last_total_reading_unit_count = ?, last_month_units = ?, last_reading_date = ?
        WHERE k_number = ?
      `;
  
      db.query(
        updateReadingsQuery,
        [unitsConsumed, unitsUsed, currentDate, kNumber],
        (err) => {
          if (err) {
            console.error("Error updating readings table:", err);
            return res
              .status(500)
              .json({ error: "Database error while updating readings." });
          }
  
          // Calculate bill start and end dates
          const billStartDate = new Date(currentDate);
          billStartDate.setDate(1); // Start of the current month
          billStartDate.setMonth(billStartDate.getMonth() - 1); // Move to the previous month
          const billEndDate = currentDate;
  
          // Fetch the applicable tariff based on the user type
          const fetchTariffQuery = `
            SELECT tariffs.rate, tariffs.fixed_charge
            FROM tariffs
            JOIN customers ON tariffs.user_type = customers.user_type
            WHERE customers.k_number = ?
          `;
  
          db.query(fetchTariffQuery, [kNumber], (err, tariffResults) => {
            if (err) {
              console.error("Error fetching tariff data:", err);
              return res
                .status(500)
                .json({ error: "Database error while fetching tariff data." });
            }
  
            if (tariffResults.length === 0) {
              return res.status(404).json({
                error: "No tariff data found for the specified user type.",
              });
            }
  
            const { rate, fixed_charge } = tariffResults[0];
            const totalAmount =
              unitsUsed * parseFloat(rate) + parseFloat(fixed_charge);
  
            // Insert or update the bill record
            const insertBillQuery = `
              UPDATE bills
  SET 
      bill_start_date = ?, 
      bill_end_date = ?, 
      unit_consumed = ?, 
      total_amount = ?, 
      due_date = ?, 
      payment_status = ?
  WHERE 
      k_number = ? AND 
      meter_number = ?;
  
            `;
  
            const dueDate = new Date(billEndDate);
            dueDate.setDate(dueDate.getDate() + 15); // Due date is 15 days after bill end date
  
            const billData = [
              billStartDate, // bill_start_date
              billEndDate, // bill_end_date
              unitsUsed, // unit_consumed
              totalAmount, // total_amount
              dueDate, // due_date
              false, // payment_status (false indicates unpaid)
              kNumber, // k_number
              meter_number, // meter_number
            ];
  
            db.query(insertBillQuery, billData, (err) => {
              if (err) {
                console.error("Error inserting into bills table:", err);
                return res
                  .status(500)
                  .json({ error: "Database error while inserting bill data." });
              }
  
              return res.status(200).json({
                message:
                  "Meter reading submitted, readings updated, and bill generated successfully!",
                bill: {
                  kNumber,
                  meterNumber: meter_number,
                  billStartDate,
                  billEndDate,
                  unitsConsumed: unitsUsed,
                  totalAmount,
                  dueDate,
                },
              });
            });
          });
        }
      );
    });
  });
  
  app.post("/addconnection", (req, res) => {
    const {
      k_number,
      meter_number,
      name,
      contact,
      email,
      state,
      district,
      address,
      pincode,
      user_type,
    } = req.body;
  
    // SQL query to insert into the 'customers' table
    const insertCustomerQuery = `
        INSERT INTO customers (k_number, meter_number, name, contact, email, state, district, address, pincode, user_type)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
  
    const customerValues = [
      k_number,
      meter_number,
      name,
      contact,
      email,
      state,
      district,
      address,
      pincode,
      user_type,
    ];
  
    db.query(insertCustomerQuery, customerValues, (err, result) => {
      if (err) {
        console.error("Error inserting into customers table:", err);
        return res.status(500).json({ error: "Database error" });
      }
  
      // Insert into 'readings' table
      const insertReadingsQuery = `
          INSERT INTO readings (k_number, meter_number, last_total_reading_unit_count, last_month_units, last_reading_date)
          VALUES (?, ?, ?, ?, ?)
        `;
  
      const readingsValues = [
        k_number, // k_number
        meter_number, // meter_number
        0.0, // last_total_reading_unit_count
        0.0, // last_month_units
        new Date(), // last_reading_date (current date)
      ];
  
      db.query(insertReadingsQuery, readingsValues, (err) => {
        if (err) {
          console.error("Error inserting into readings table:", err);
          return res
            .status(500)
            .json({ error: "Error adding to readings table" });
        }
  
        // Insert into 'bills' table
        const insertBillsQuery = `
            INSERT INTO bills (k_number, meter_number, bill_start_date, bill_end_date, unit_consumed, total_amount, due_date, payment_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `;
  
        const billsValues = [
          k_number, // k_number
          meter_number, // meter_number
          new Date(), // bill_start_date (current date)
          new Date(), // bill_end_date (same as start date initially)
          0.0, // unit_consumed
          0.0, // total_amount
          new Date(new Date().setDate(new Date().getDate() + 30)), // due_date (30 days from now)
          false, // payment_status (unpaid)
        ];
  
        db.query(insertBillsQuery, billsValues, (err) => {
          if (err) {
            console.error("Error inserting into bills table:", err);
            return res.status(500).json({ error: "Error adding to bills table" });
          }
  
          return res.json({
            message: "Customer, readings, and initial bill added successfully!",
          });
        });
      });
    });
  });
  
  app.get("/connectionrequest/data", async (req, res) => {
    db.query(`SELECT * FROM connectionrequest`, (err, result) => {
      if (err) {
        console.error("Database query error:", err);
        res.status(500).json({ error: "Database query failed" });
      } else {
        console.log(result); // Check the result
        res.json(result); // Send the query result as JSON
      }
    });
  });
  
  app.delete("/connectionrequest/decline-request/:id", (req, res) => {
    const requestId = parseInt(req.params.id);
  
    const deleteQuery = `DELETE FROM connectionrequest WHERE request_number = ?`;
  
    db.query(deleteQuery, [requestId], (err) => {
      if (err) {
        console.error("Error deleting connection request:", err);
        return res.status(500).json({ message: "Error declining request" });
      }
  
      return res.json({ message: "Request declined successfully" });
    });
  });
  
  // Route to approve a connection request
  app.post("/connectionrequest/approve-request/:id", async (req, res) => {
    const requestId = parseInt(req.params.id);
  
    // Function to generate unique K number
    async function generateUniqueKNumber() {
      while (true) {
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        const kNumber = `K${randomDigits}`;
  
        const [result] = await new Promise((resolve, reject) => {
          const query = `SELECT k_number FROM customers WHERE k_number = ?`;
          db.query(query, [kNumber], (err, results) => {
            if (err) return reject(err);
            resolve(results);
          });
        });
  
        if (!result) return kNumber; // If no matching k_number is found, return the unique K number
      }
    }
  
    // Function to generate unique Meter number
    async function generateUniqueMNumber() {
      while (true) {
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        const mNumber = `M${randomDigits}`;
  
        const [result] = await new Promise((resolve, reject) => {
          const query = `SELECT meter_number FROM customers WHERE meter_number = ?`;
          db.query(query, [mNumber], (err, results) => {
            if (err) return reject(err);
            resolve(results);
          });
        });
  
        if (!result) return mNumber; // If no matching meter_number is found, return the unique M number
      }
    }
  
    try {
      const kNumber = await generateUniqueKNumber();
      const mNumber = await generateUniqueMNumber();
  
      const fetchRequestQuery = `SELECT * FROM connectionrequest WHERE request_number = ?`;
  
      db.query(fetchRequestQuery, [requestId], (err, results) => {
        if (err) {
          console.error("Error fetching connection request:", err);
          return res.status(500).json({ message: "Error fetching request" });
        }
  
        const request = results[0];
  
        if (!request) {
          return res.status(404).json({ message: "Request not found" });
        }
  
        const insertCustomerQuery = `
          INSERT INTO customers (k_number, meter_number, name, contact, email, state, district, address, pincode, user_type)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
  
        const customerData = [
          kNumber,
          mNumber,
          request.name,
          request.contact,
          request.email,
          request.state,
          request.district,
          request.address,
          request.pincode,
          request.user_type,
        ];
  
        db.query(insertCustomerQuery, customerData, (err) => {
          if (err) {
            console.error("Error inserting into customers table:", err);
            return res.status(500).json({ message: "Error approving request" });
          }
  
          // Insert into the readings table
          const insertReadingsQuery = `
            INSERT INTO readings (k_number, meter_number, last_total_reading_unit_count, last_month_units, last_reading_date)
            VALUES (?, ?, ?, ?, ?)
          `;
  
          const readingsData = [
            kNumber, // k_number
            mNumber, // meter_number
            0.0, // last_total_reading_unit_count
            0.0, // last_month_units
            new Date(), // last_reading_date
          ];
  
          db.query(insertReadingsQuery, readingsData, (err) => {
            if (err) {
              console.error("Error inserting into readings table:", err);
              return res
                .status(500)
                .json({ message: "Error adding to readings table" });
            }
  
            // Insert into the bills table
            const insertBillQuery = `
              INSERT INTO bills (k_number, meter_number, bill_start_date, bill_end_date, unit_consumed, total_amount, due_date, payment_status)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;
  
            const billStartDate = new Date();
            const billEndDate = new Date();
            billEndDate.setMonth(billEndDate.getMonth() + 1); // End date = 1 month later
            const dueDate = new Date(billEndDate);
            dueDate.setDate(dueDate.getDate() + 15); // Due date = 15 days after end date
  
            const billData = [
              kNumber, // k_number
              mNumber, // meter_number
              billStartDate, // bill_start_date
              billEndDate, // bill_end_date
              0.0, // unit_consumed
              0.0, // total_amount
              dueDate, // due_date
              false, // payment_status
            ];
  
            db.query(insertBillQuery, billData, (err) => {
              if (err) {
                console.error("Error inserting into bills table:", err);
                return res
                  .status(500)
                  .json({ message: "Error adding to bills table" });
              }
  
              // Delete the request from the connectionrequest table
              const deleteQuery = `DELETE FROM connectionrequest WHERE request_number = ?`;
  
              db.query(deleteQuery, [requestId], (err) => {
                if (err) {
                  console.error(
                    "Error deleting from connectionrequest table:",
                    err
                  );
                  return res
                    .status(500)
                    .json({ message: "Error approving request" });
                }
  
                return res.json({
                  message:
                    "Request approved successfully. Customer, readings, and initial bill added!",
                });
              });
            });
          });
        });
      });
    } catch (error) {
      console.error("Error generating unique numbers:", error);
      return res.status(500).json({ message: "Server error" });
    }
  });
  
  // API route to get the latest 5 connections
  app.get("/recentconnection/data", (req, res) => {
    const sql = `SELECT * FROM customers ORDER BY connection_date DESC LIMIT 5`;
    db.query(sql, (err, results) => {
      if (err) {
        console.error("Error fetching recent connections:", err);
        res.status(500).json({ error: "Database error" });
      } else {
        res.json(results);
      }
    });
  });
  
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
  

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
