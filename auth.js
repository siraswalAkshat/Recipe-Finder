const Auth = (function () {

  const USERS_KEY = "tm_users";         
  const SESSION_KEY = "tm_currentUser"; 
  function _getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function _setUsers(arr) {
    localStorage.setItem(USERS_KEY, JSON.stringify(arr));
  }

  function _getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function _setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  
  function _clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  
  function _simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString();
  }

  
  async function signup({ name, email, password }) {
    if (!name || !email || !password) {
      return { success: false, message: "Please fill all fields." };
    }

    const users = _getUsers();

  
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { success: false, message: "An account with this email already exists." };
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      passwordHash: _simpleHash(password)
    };

    users.push(newUser);
    _setUsers(users);

  
    _setSession({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email
    });

    return { success: true };
  }

  
  async function login(email, password) {
    if (!email || !password) {
      return { success: false, message: "Please enter email & password." };
    }

    const users = _getUsers();
    const user = users.find(
      u => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!user) {
      return { success: false, message: "No account found for this email." };
    }

    if (user.passwordHash !== _simpleHash(password)) {
      return { success: false, message: "Incorrect password." };
    }

  
    _setSession({
      id: user.id,
      name: user.name,
      email: user.email
    });

    return { success: true };
  }

  
  function logout() {
    _clearSession();
  }

  
  function currentUser() {
    return _getSession();
  }

  return {
    signup,
    login,
    logout,
    currentUser
  };
})();

(function () {

  function mountNavbar() {
    const container = document.querySelector(".nav-actions");
    if (!container) return;

    container.innerHTML = ""; 

    const user = Auth.currentUser();

    if (user) {
      
      const firstName = user.name.split(" ")[0];

      const wrapper = document.createElement("div");
      wrapper.className = "nav-user";

      wrapper.innerHTML = `
        <span class="greet">Hi ${firstName} 👋</span>
        <button id="logoutBtn" class="cta-btn small">Logout</button>
      `;

      container.appendChild(wrapper);

      document.getElementById("logoutBtn").addEventListener("click", () => {
        Auth.logout();
        mountNavbar();
        location.reload(); 
      });

    } else {
    
      const loginBtn = document.createElement("button");
      loginBtn.className = "cta-btn outline";
      loginBtn.textContent = "Login";
      loginBtn.addEventListener("click", () => {
        window.location = "login.html";
      });

      const signupBtn = document.createElement("button");
      signupBtn.className = "cta-btn";
      signupBtn.style.marginLeft = "8px";
      signupBtn.textContent = "Join Now";
      signupBtn.addEventListener("click", () => {
        window.location = "signup.html";
      });

      container.appendChild(loginBtn);
      container.appendChild(signupBtn);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountNavbar();
  });

  window.Auth = Auth;

})();