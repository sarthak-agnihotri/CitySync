
/**
 * test-apis.js
 * End-to-end API verification script for CitySyncPublic.
 * Tests health, stats, citizen authentication, grievance submission,
 * tracking, notifications, upvoting, rating, and reopening.
 * Starts a temporary HTTP server and closes it after testing.
 */

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const http = require("http");
const app = require("./src/app");
const connectDB = require("./src/config/db");
const mongoose = require("mongoose");
const Grievance = require("./src/models/Grievance");

/**
 * Runs sequential smoke tests against the Express app using Node's built-in http module.
 */
const runTests = async () => {
  console.log("=== Starting CitySyncPublic Complete API Audit ===");

  const testPort = 5025;
  const server = http.createServer(app);
  let exitCode = 0;
  let serverStarted = false;

  try {
    await connectDB();

    // Start temporary test server on port 5025 so it doesn't conflict with the main server
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(testPort, "127.0.0.1", resolve);
    });

    serverStarted = true;

    const baseUrl = `http://127.0.0.1:${testPort}`;

    /**
     * Minimal HTTP request helper supporting JSON payloads and Bearer auth headers.
     */
    const request = (method, route, data, token) => {
      return new Promise((resolve, reject) => {
        const u = new URL(baseUrl + route);
        const postData = data
          ? (typeof data === "string" ? data : JSON.stringify(data))
          : null;

        const headers = {};

        if (postData) {
          headers["Content-Type"] = "application/json";
          headers["Content-Length"] = Buffer.byteLength(postData);
        }

        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const req = http.request(u, { method, headers }, (res) => {
          let body = "";

          res.on("data", (c) => (body += c));

          res.on("end", () => {
            let parsed;

            try {
              parsed = JSON.parse(body);
            } catch {
              parsed = body;
            }

            resolve({ status: res.statusCode, data: parsed });
          });
        });

        req.on("error", reject);

        if (postData) {
          req.write(postData);
        }

        req.end();
      });
    };

    const results = [];

    const logTest = (num, name, passed, details) => {
      results.push({ num, name, passed, details });

      console.log(
        `${passed ? "✅ [PASS]" : "❌ [FAIL]"} Test ${num}: ${name} (${JSON.stringify(details || {})})`
      );
    };

    // 1. Health checks
    const h1 = await request("GET", "/");

    logTest(1, "Root Service Probe (GET /)", h1.status === 200, {
      status: h1.status
    });

    const h2 = await request("GET", "/api/health");

    logTest(2, "Health Endpoint (GET /api/health)", h2.status === 200, {
      status: h2.status
    });

    // 2. Public Grievances Stats
    const stats = await request("GET", "/api/citizen/grievances/stats");

    logTest(
      3,
      "Public Stats (GET /api/citizen/grievances/stats)",
      stats.status === 200 && !!stats.data.stats,
      {
        status: stats.status,
        totalReported: stats.data.stats?.totalReported
      }
    );

    // 3. Public GIS Map
    const mapRes = await request("GET", "/api/citizen/grievances/map");

    logTest(
      4,
      "Public GIS Map (GET /api/citizen/grievances/map)",
      mapRes.status === 200 && Array.isArray(mapRes.data.grievances),
      {
        status: mapRes.status,
        count: mapRes.data.count
      }
    );

    // 4. Citizen Registration
    const testEmail = `audit_citizen_${Date.now()}@citysync.gov`;
    const initialPassword = "InitialPassword@123";

    const reg = await request("POST", "/api/citizen/auth/register", {
      name: "Audit Tester",
      email: testEmail,
      password: initialPassword,
      phone: "+91 98765 00000",
      address: "Civic Road, Zone 1"
    });

    const token = reg.data.token;

    logTest(
      5,
      "Citizen Registration (POST /api/citizen/auth/register)",
      reg.status === 201 && !!token,
      {
        status: reg.status,
        userId: reg.data.user?.id
      }
    );

    if (!token) {
      throw new Error("Citizen registration failed. Cannot continue authenticated tests.");
    }

    // 5. Duplicate Citizen Registration Prevention
    const dupReg = await request("POST", "/api/citizen/auth/register", {
      name: "Duplicate Tester",
      email: testEmail,
      password: initialPassword
    });

    logTest(6, "Duplicate Email Prevention", dupReg.status === 409, {
      status: dupReg.status
    });

    // 6. Citizen Login
    const login = await request("POST", "/api/citizen/auth/login", {
      email: testEmail,
      password: initialPassword
    });

    logTest(
      7,
      "Citizen Login (POST /api/citizen/auth/login)",
      login.status === 200 && !!login.data.token,
      {
        status: login.status
      }
    );

    // 7. Get Authenticated Citizen Profile
    const me = await request("GET", "/api/citizen/auth/me", null, token);

    logTest(
      8,
      "Profile Retrieval (GET /api/citizen/auth/me)",
      me.status === 200 && me.data.user?.email === testEmail,
      {
        status: me.status,
        name: me.data.user?.name
      }
    );

    // 8. Update Profile Details
    const updateProf = await request(
      "PUT",
      "/api/citizen/auth/profile",
      {
        name: "Audit Tester Updated",
        phone: "+91 99999 11111",
        address: "Updated Ward Address 42"
      },
      token
    );

    logTest(
      9,
      "Update Profile (PUT /api/citizen/auth/profile)",
      updateProf.status === 200 && updateProf.data.user?.name === "Audit Tester Updated",
      {
        status: updateProf.status,
        updatedPhone: updateProf.data.user?.phone
      }
    );

    // 9. Change Password
    const changedPassword = "NewChangedPassword@456";

    const changePass = await request(
      "POST",
      "/api/citizen/auth/change-password",
      {
        currentPassword: initialPassword,
        newPassword: changedPassword
      },
      token
    );

    logTest(10, "Change Password (POST /api/citizen/auth/change-password)", changePass.status === 200, {
      status: changePass.status,
      message: changePass.data.message
    });

    // 10. Forgot Password (OTP Generation)
    const forgot = await request("POST", "/api/citizen/auth/forgot-password", {
      email: testEmail
    });

    const otp = forgot.data.otp;

    logTest(
      11,
      "Forgot Password OTP (POST /api/citizen/auth/forgot-password)",
      forgot.status === 200 && !!otp,
      {
        status: forgot.status,
        otpLength: otp ? otp.length : 0
      }
    );

    // 11. Reset Password with OTP
    const resetFinalPass = "FinalResetPass@789";

    const resetRes = await request(
      "POST",
      "/api/citizen/auth/reset-password",
      {
        email: testEmail,
        otp,
        newPassword: resetFinalPass
      }
    );

    logTest(12, "Reset Password with OTP (POST /api/citizen/auth/reset-password)", resetRes.status === 200, {
      status: resetRes.status,
      message: resetRes.data.message
    });

    // Re-login with the newly reset password
    const relogin = await request("POST", "/api/citizen/auth/login", {
      email: testEmail,
      password: resetFinalPass
    });

    const freshToken = relogin.data.token;

    if (!freshToken) {
      throw new Error("Login after password reset failed.");
    }

    // 12. Submit Grievance (Testing Pothole with SLA 48h)
    const sub = await request(
      "POST",
      "/api/citizen/grievances/submit",
      {
        category: "pothole",
        title: "Dangerous Pothole on Market Lane",
        description: "Severe pothole causing vehicle skids and water logging.",
        zone: "Zone 1 - Central Ward",
        landmark: "Near Gate 1 Metro",
        latitude: "28.6145",
        longitude: "77.2105"
      },
      freshToken
    );

    const createdTicketId = sub.data.ticketId;

    logTest(
      13,
      "Submit Grievance (POST /api/citizen/grievances/submit)",
      sub.status === 201 && !!createdTicketId,
      {
        status: sub.status,
        ticketId: createdTicketId,
        assignedDept: sub.data.grievance?.assignedDepartment,
        slaHours: sub.data.grievance?.slaHours
      }
    );

    if (!createdTicketId) {
      throw new Error("Grievance submission failed. Cannot continue grievance tests.");
    }

    // 13. Public Track Grievance by Ticket ID
    const track = await request(
      "GET",
      `/api/citizen/grievances/track/${createdTicketId}`
    );

    logTest(
      14,
      "Track Grievance (GET /api/citizen/grievances/track/:ticketId)",
      track.status === 200 && track.data.grievance?.ticketId === createdTicketId,
      {
        status: track.status,
        ticketStatus: track.data.grievance?.status
      }
    );

    // 14. My Complaints (Authenticated Citizen History)
    const myComplaints = await request(
      "GET",
      "/api/citizen/grievances/my-complaints",
      null,
      freshToken
    );

    const hasTicket = myComplaints.data.grievances?.some(
      (g) => g.ticketId === createdTicketId
    );

    logTest(
      15,
      "My Complaints History (GET /api/citizen/grievances/my-complaints)",
      myComplaints.status === 200 && hasTicket,
      {
        status: myComplaints.status,
        count: myComplaints.data.count
      }
    );

    // 15. Upvote Grievance (+1)
    const upvote1 = await request(
      "POST",
      `/api/citizen/grievances/${createdTicketId}/upvote`,
      null,
      freshToken
    );

    logTest(
      16,
      "Community Upvote (POST /api/citizen/grievances/:ticketId/upvote)",
      upvote1.status === 200 && upvote1.data.upvotes === 1,
      {
        status: upvote1.status,
        upvotes: upvote1.data.upvotes,
        alreadyUpvoted: upvote1.data.alreadyUpvoted
      }
    );

    // 16. Duplicate Upvote Guard
    const upvote2 = await request(
      "POST",
      `/api/citizen/grievances/${createdTicketId}/upvote`,
      null,
      freshToken
    );

    logTest(
      17,
      "Duplicate Upvote Prevention",
      upvote2.status === 200 && upvote2.data.alreadyUpvoted === true,
      {
        status: upvote2.status,
        alreadyUpvoted: upvote2.data.alreadyUpvoted
      }
    );

    // 17. In-Portal Notifications List
    const notifs = await request(
      "GET",
      "/api/citizen/grievances/notifications",
      null,
      freshToken
    );

    const notifItem = notifs.data.notifications?.[0];

    logTest(
      18,
      "Notifications List (GET /api/citizen/grievances/notifications)",
      notifs.status === 200 && notifs.data.unreadCount > 0,
      {
        status: notifs.status,
        unreadCount: notifs.data.unreadCount,
        notificationTitle: notifItem?.title
      }
    );

    // 18. Mark Single Notification Read
    if (notifItem) {
      const readSingle = await request(
        "PATCH",
        `/api/citizen/grievances/notifications/${notifItem._id}/read`,
        null,
        freshToken
      );

      logTest(
        19,
        "Mark Notification Read (PATCH /api/citizen/grievances/notifications/:id/read)",
        readSingle.status === 200,
        {
          status: readSingle.status,
          message: readSingle.data.message
        }
      );
    }

    // 19. Mark All Notifications Read
    const readAll = await request(
      "POST",
      "/api/citizen/grievances/notifications/read-all",
      null,
      freshToken
    );

    logTest(
      20,
      "Mark All Notifications Read (POST /api/citizen/grievances/notifications/read-all)",
      readAll.status === 200,
      {
        status: readAll.status,
        message: readAll.data.message
      }
    );

    // 20. Rating & Reopen Workflow
    // Prepare a resolved grievance for testing rating & reopen
    await Grievance.updateOne(
      { ticketId: createdTicketId },
      {
        $set: {
          status: "resolved",
          resolutionNotes: "Dispatched PWD hot-mix asphalt team and leveled the crater.",
          resolvedAt: new Date()
        }
      }
    );

    // 21. Rate Resolved Grievance (5 Stars)
    const rateRes = await request(
      "POST",
      `/api/citizen/grievances/${createdTicketId}/rate`,
      {
        rating: 5,
        feedback: "Great and fast work by the PWD road maintenance crew!"
      },
      freshToken
    );

    logTest(
      21,
      "Rate Resolved Grievance (POST /api/citizen/grievances/:ticketId/rate)",
      rateRes.status === 200 && rateRes.data.grievance?.satisfactionRating === 5,
      {
        status: rateRes.status,
        rating: rateRes.data.grievance?.satisfactionRating
      }
    );

    // 22. Reopen Unsatisfactory Grievance
    const reopenRes = await request(
      "POST",
      `/api/citizen/grievances/${createdTicketId}/reopen`,
      {
        reason: "Road resurfacing cracked again under heavy rain within 24 hours."
      },
      freshToken
    );

    logTest(
      22,
      "Reopen Grievance (POST /api/citizen/grievances/:ticketId/reopen)",
      reopenRes.status === 200 && reopenRes.data.grievance?.status === "reopened",
      {
        status: reopenRes.status,
        newStatus: reopenRes.data.grievance?.status,
        priority: reopenRes.data.grievance?.priority
      }
    );

    // Summary
    console.log("\n============================================");

    const passed = results.filter((r) => r.passed).length;
    const failed = results.filter((r) => !r.passed).length;

    console.log(`TOTAL AUDIT TESTS: ${results.length} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log("============================================");

    if (failed > 0) {
      exitCode = 1;
    }
  } catch (err) {
    console.error("Test execution failed:", err);
    exitCode = 1;
  } finally {
    // Always tear down the test server and DB connection before exiting
    if (serverStarted) {
      await new Promise((resolve) => server.close(resolve));
    }

    await mongoose.disconnect();
    process.exitCode = exitCode;
  }
};

runTests();
