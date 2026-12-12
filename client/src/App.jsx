import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://joblens-mern.onrender.com/api";

// Skill database with alternative names
const skillDatabase = [
  { name: "JavaScript", aliases: ["javascript", "js"] },
  { name: "React", aliases: ["react", "react.js", "reactjs"] },
  { name: "Node.js", aliases: ["node.js", "nodejs", "node"] },
  { name: "MongoDB", aliases: ["mongodb", "mongo db"] },
  { name: "Express.js", aliases: ["express", "express.js", "expressjs"] },
  { name: "Java", aliases: ["java"] },
  { name: "Python", aliases: ["python", "py"] },
  { name: "SQL", aliases: ["sql", "mysql", "postgresql"] },
  { name: "HTML", aliases: ["html", "html5"] },
  { name: "CSS", aliases: ["css", "css3"] },
  { name: "AWS", aliases: ["aws", "amazon web services"] },
  { name: "Docker", aliases: ["docker", "containerization"] },
  { name: "Git", aliases: ["git", "github", "version control"] },
  { name: "DSA", aliases: ["dsa", "data structures", "algorithms"] },
  { name: "Communication", aliases: ["communication", "communication skills"] },
  { name: "TypeScript", aliases: ["typescript", "ts"] },
  { name: "Spring Boot", aliases: ["spring boot", "springboot"] },
  { name: "C", aliases: ["c programming", "c language"] },
  { name: "C++", aliases: ["c++", "cpp"] },
  { name: "C#", aliases: ["c#", "c sharp"] },
  { name: "PHP", aliases: ["php"] },
  { name: "Angular", aliases: ["angular", "angularjs"] },
  { name: "Vue.js", aliases: ["vue", "vue.js", "vuejs"] },
  { name: "Next.js", aliases: ["next.js", "nextjs"] },
  { name: "Redux", aliases: ["redux"] },
  { name: "REST API", aliases: ["rest api", "restful api"] },
  { name: "GraphQL", aliases: ["graphql"] },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { name: "Jenkins", aliases: ["jenkins"] },
  { name: "Linux", aliases: ["linux"] },
  { name: "Machine Learning", aliases: ["machine learning", "ml"] },
  { name: "Artificial Intelligence", aliases: ["artificial intelligence", "ai"] },
  { name: "Data Analysis", aliases: ["data analysis", "data analytics"] },
  { name: "Problem Solving", aliases: ["problem solving", "problem-solving"] },
  { name: "Teamwork", aliases: ["teamwork", "team work"] },
  { name: "Leadership", aliases: ["leadership", "team leadership"] },
  { name: "Agile", aliases: ["agile", "scrum"] }
];

const containsSkill = (text, phrase) => {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, "i");
  return pattern.test(text);
};

function App() {
  const [jobDescription, setJobDescription] = useState("");
  const [skills, setSkills] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [history, setHistory] = useState([]);

  // Restore login details from this browser
  const [token, setToken] = useState(() => localStorage.getItem("joblens_token") || "");

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("joblens_user") || "null");
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [showAuth, setShowAuth] = useState(false);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const logout = () => {
    localStorage.removeItem("joblens_token");
    localStorage.removeItem("joblens_user");

    setToken("");
    setCurrentUser(null);
    setHistory([]);
    setResult(null);
    setSaveMessage("You have been logged out.");
    setShowAuth(false);
  };

  // Fetch only the logged-in user's saved analyses
  const fetchHistory = async (authToken) => {
    if (!authToken) {
      setHistory([]);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/analyses`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      if (response.status === 401) {
        logout();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load history");
      }

      setHistory(await response.json());
    } catch (err) {
      console.error("History error:", err.message);
    }
  };

  useEffect(() => {
    if (token) {
      fetchHistory(token);
    } else {
      setHistory([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Signup and login
  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthError("");

    if (authMode === "signup" && !authName.trim()) {
      setAuthError("Please enter your name.");
      return;
    }

    setAuthLoading(true);

    try {
      const endpoint = authMode === "signup" ? "signup" : "login";

      const body = authMode === "signup"
        ? {
            name: authName.trim(),
            email: authEmail.trim(),
            password: authPassword
          }
        : {
            email: authEmail.trim(),
            password: authPassword
          };

      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      localStorage.setItem("joblens_token", data.token);
      localStorage.setItem("joblens_user", JSON.stringify(data.user));

      setToken(data.token);
      setCurrentUser(data.user);

      setAuthPassword("");
      setAuthName("");
      setAuthEmail("");
      setShowAuth(false);

      setSaveMessage(
        authMode === "signup"
          ? "Account created successfully. Welcome to JobLens!"
          : "Login successful. Welcome back!"
      );

    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Analyze job description and save the result
  const analyzeJob = async () => {
    if (!jobDescription.trim() || !skills.trim()) {
      setError("Please enter both the job description and your skills.");
      setResult(null);
      setSaveMessage("");
      return;
    }

    if (!token) {
      setError("Please login or create an account before analyzing and saving a job.");
      setAuthMode("login");
      setShowAuth(true);
      return;
    }

    setError("");
    setSaveMessage("");

    const jobText = jobDescription.toLowerCase();
    const userSkillText = skills.toLowerCase();

    const requiredSkills = skillDatabase.filter((skill) =>
      skill.aliases.some((alias) => containsSkill(jobText, alias))
    );

    const userSkills = skillDatabase
      .filter((skill) =>
        skill.aliases.some((alias) => containsSkill(userSkillText, alias))
      )
      .map((skill) => skill.name);

    const matchedSkills = requiredSkills
      .filter((skill) => userSkills.includes(skill.name))
      .map((skill) => skill.name);

    const missingSkills = requiredSkills
      .filter((skill) => !userSkills.includes(skill.name))
      .map((skill) => skill.name);

    const score = requiredSkills.length > 0
      ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
      : 0;

    const status = score >= 75
      ? "Strong Match"
      : score >= 50
      ? "Moderate Match"
      : "Needs Preparation";

    setResult({
      score,
      matchedSkills,
      missingSkills,
      requiredSkills: requiredSkills.map((skill) => skill.name)
    });

    try {
      const response = await fetch(`${API_URL}/analyses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          jobDescription,
          userSkills,
          matchedSkills,
          missingSkills,
          score,
          eligibilityStatus: status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save analysis");
      }

      setSaveMessage("Analysis saved successfully!");
      await fetchHistory(token);

    } catch (err) {
      setSaveMessage("Analysis completed, but saving failed: " + err.message);
    }
  };

  // Preparation recommendations
  const getRecommendation = (skill) => {
    const recommendations = {
      JavaScript: "Practice variables, functions, arrays, objects and asynchronous JavaScript.",
      React: "Learn components, props, state, hooks and React Router.",
      "Node.js": "Practice server creation, modules, npm and asynchronous programming.",
      MongoDB: "Learn collections, documents, CRUD operations and Mongoose.",
      "Express.js": "Practice routes, middleware and REST API development.",
      Java: "Study OOP, collections, exception handling and Java fundamentals.",
      Python: "Practice Python syntax, functions, OOP and data structures.",
      SQL: "Learn SELECT, JOIN, GROUP BY and database queries.",
      HTML: "Practice semantic HTML, forms and page structure.",
      CSS: "Learn Flexbox, Grid, responsive design and styling.",
      AWS: "Understand EC2, S3, IAM and basic cloud deployment.",
      Docker: "Practice Dockerfiles, images, containers and Docker Compose.",
      Git: "Practice commits, branches, merges, push and pull operations.",
      DSA: "Solve problems involving arrays, strings, trees, graphs and sorting.",
      Communication: "Practice technical explanations, presentations and interviews.",
      TypeScript: "Learn types, interfaces, generics and TypeScript with React.",
      "Spring Boot": "Practice REST controllers, dependency injection and Spring Data JPA.",
      C: "Practice pointers, arrays, functions and memory management.",
      "C++": "Study OOP, STL, pointers and problem-solving.",
      "C#": "Learn classes, interfaces, collections and .NET fundamentals.",
      PHP: "Practice PHP syntax, forms, sessions and database connectivity.",
      Angular: "Learn components, services, routing and Angular forms.",
      "Vue.js": "Practice components, directives, reactivity and Vue Router.",
      "Next.js": "Learn routing, server rendering and API routes.",
      Redux: "Practice stores, reducers, actions and state management.",
      "REST API": "Learn HTTP methods, status codes and API testing.",
      GraphQL: "Understand schemas, queries, mutations and resolvers.",
      Kubernetes: "Learn pods, deployments, services and basic cluster management.",
      Jenkins: "Practice pipelines, build stages and automated deployment.",
      Linux: "Practice terminal commands, permissions and shell basics.",
      "Machine Learning": "Study supervised learning, model training and evaluation.",
      "Artificial Intelligence": "Understand AI fundamentals, applications and basic models.",
      "Data Analysis": "Practice data cleaning, visualization and interpretation.",
      "Problem Solving": "Solve coding challenges and explain your approach.",
      Teamwork: "Practice collaboration, task planning and team projects.",
      Leadership: "Develop planning, decision-making and team coordination skills.",
      Agile: "Learn Scrum roles, sprints, stand-ups and backlog management."
    };

    return recommendations[skill] ||
      `Study the fundamentals of ${skill} and complete a practical exercise.`;
  };

  // Delete only an analysis belonging to the logged-in user
  const deleteAnalysis = async (id) => {
    if (!window.confirm("Are you sure you want to delete this analysis?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/analyses/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete analysis");
      }

      setSaveMessage("Analysis deleted successfully!");
      await fetchHistory(token);

    } catch (err) {
      setSaveMessage("Delete failed: " + err.message);
    }
  };

  const eligibilityStatus = () => {
    if (!result) return "";

    if (result.score >= 75) return "Strong Match";
    if (result.score >= 50) return "Moderate Match";

    return "Needs Preparation";
  };

  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">
        <h2>JobLens<span>.</span></h2>

        <div className="nav-links">
          <a href="#analyzer">Analyzer</a>
          <a href="#history">History</a>
          <a href="#about">About</a>

          {currentUser ? (
            <>
              <span className="welcome-user">
                Hi, {currentUser.name}
              </span>

              <button className="login-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="login-btn"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
                setShowAuth(true);
              }}
            >
              Login / Signup
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="hero">

        <div className="tag">SMART CAREER ANALYSIS</div>

        <h1>
          Find Your Fit.
          <br />
          <span>Build Your Future.</span>
        </h1>

        <p>
          Analyze job descriptions, discover missing skills,
          and create a personalized preparation roadmap.
        </p>

        {saveMessage && <p>{saveMessage}</p>}

        {/* Login and Signup Form */}
        {showAuth && !currentUser && (
          <section className="analyzer auth-card" id="auth">

            <h2>
              {authMode === "signup"
                ? "Create Your Account"
                : "Welcome Back"}
            </h2>

            <p>
              {authMode === "signup"
                ? "Sign up to save and manage your job analyses."
                : "Login to access your saved job analyses."}
            </p>

            <form onSubmit={handleAuthSubmit}>

              {authMode === "signup" && (
                <>
                  <label htmlFor="auth-name">Name</label>

                  <input
                    id="auth-name"
                    type="text"
                    placeholder="Enter your name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required
                  />
                </>
              )}

              <label htmlFor="auth-email">Email</label>

              <input
                id="auth-email"
                type="email"
                placeholder="Enter your email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
              />

              <label htmlFor="auth-password">Password</label>

              <input
                id="auth-password"
                type="password"
                placeholder="Enter your password (minimum 6 characters)"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                minLength={6}
                required
              />

              {authError && (
                <p className="error">{authError}</p>
              )}

              <button
                className="analyze-btn"
                type="submit"
                disabled={authLoading}
              >
                {authLoading
                  ? "Please wait..."
                  : authMode === "signup"
                  ? "Create Account"
                  : "Login"}
              </button>

            </form>

            <p className="auth-switch">
              {authMode === "signup"
                ? "Already have an account? "
                : "Don't have an account? "}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === "signup" ? "login" : "signup");
                  setAuthError("");
                  setAuthPassword("");
                }}
              >
                {authMode === "signup" ? "Login" : "Sign up"}
              </button>
            </p>

            <button
              type="button"
              className="auth-cancel"
              onClick={() => setShowAuth(false)}
            >
              Close
            </button>

          </section>
        )}

        {/* Job Analyzer */}
        <section className="analyzer" id="analyzer">

          <h2>Analyze Your Job Match</h2>

          <label>Job Description</label>

          <textarea
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />

          <label>Your Skills (comma separated)</label>

          <textarea
            placeholder="Example: Java, React, Python, MongoDB..."
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />

          <button className="analyze-btn" onClick={analyzeJob}>
            Analyze Job
          </button>

          {error && <p className="error">{error}</p>}

        </section>

        {/* Analysis Results */}
        {result && (
          <section className="results">

            <h2>Your Job Match Results</h2>

            <div className="score">
              <strong>{result.score}%</strong>
              <span>{eligibilityStatus()}</span>
              <span>Skill Match Score</span>
            </div>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${result.score}%` }}
              ></div>
            </div>

            <h3>Matching Skills</h3>

            <p>
              {result.matchedSkills.length > 0
                ? result.matchedSkills.join(", ")
                : "No matching skills found."}
            </p>

            <h3>Missing Skills</h3>

            <p>
              {result.missingSkills.length > 0
                ? result.missingSkills.join(", ")
                : "No missing skills found."}
            </p>

            <h3>Preparation Priorities</h3>

            {result.missingSkills.length > 0 ? (
              <ol>
                {result.missingSkills.map((skill) => (
                  <li key={skill}>
                    <strong>{skill}:</strong> {getRecommendation(skill)}
                  </li>
                ))}
              </ol>
            ) : (
              <p>You have matched all identified skills!</p>
            )}

            <p className="score-note">
              This percentage is an estimated skill match based on
              detected keywords. It does not guarantee job eligibility.
            </p>

          </section>
        )}

        {/* Analysis History */}
        <section className="history" id="history">

          <h2>Analysis History</h2>

          <p>
            {currentUser
              ? "Your previously saved job analyses."
              : "Login to view and save your analysis history."}
          </p>

          {!currentUser ? (

            <button
              className="login-btn"
              onClick={() => {
                setAuthMode("login");
                setShowAuth(true);
              }}
            >
              Login to View History
            </button>

          ) : history.length === 0 ? (

            <p>No saved analyses yet.</p>

          ) : (

            history.map((item) => (
              <div className="history-card" key={item._id}>

                <h3>{item.eligibilityStatus}</h3>

                <h2>{item.score}% Match</h2>

                <p>
                  <strong>Your Skills:</strong>{" "}
                  {item.userSkills.join(", ")}
                </p>

                <p>
                  <strong>Matching Skills:</strong>{" "}
                  {item.matchedSkills.join(", ") || "None"}
                </p>

                <p>
                  <strong>Missing Skills:</strong>{" "}
                  {item.missingSkills.join(", ") || "None"}
                </p>

                <small>
                  {new Date(item.createdAt).toLocaleString()}
                </small>

                <button
                  className="delete-btn"
                  onClick={() => deleteAnalysis(item._id)}
                >
                  Delete Analysis
                </button>

              </div>
            ))

          )}

        </section>

        {/* About Section */}
        <section className="about" id="about">

          <h2>About JobLens</h2>

          <p>
            JobLens helps candidates understand job requirements,
            evaluate their skill matches, identify skill gaps,
            and prioritize their career preparation.
          </p>

        </section>

      </main>
    </div>
  );
}

export default App;
