// js/auth.js

// Regex del desafío
const re = {
  name: /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  phone: /^[0-9]{7,12}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/
};

// -------- Persistencia simple --------
// Estructura: users[email] = { fullName, phone, password, failed, locked }
function getUsers() {
  return JSON.parse(localStorage.getItem('users') || '{}');
}
function setUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

// -------- Utilidades UI --------
function togglePassword(btn, input) {
  btn.addEventListener('click', () => {
    const type = input.type === 'password' ? 'text' : 'password';
    input.type = type;
  });
}
function setMsg(el, text, ok = false) {
  el.textContent = text;
  el.className = 'msg ' + (text ? (ok ? 'ok' : 'err') : '');
}

// -------- Registro --------
function initRegister() {
  const fullName = document.getElementById('fullName');
  const email = document.getElementById('email');
  const phone = document.getElementById('phone');
  const password = document.getElementById('password');
  const togglePwdBtn = document.getElementById('togglePwd');
  const form = document.getElementById('registerForm');
  const msg = document.getElementById('regMsg');

  togglePassword(togglePwdBtn, password);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const users = getUsers();

    // Validaciones
    if (!re.name.test(fullName.value.trim())) return setMsg(msg, 'Nombre inválido.');
    if (!re.email.test(email.value.trim())) return setMsg(msg, 'Correo inválido.');
    if (!re.phone.test(phone.value.trim())) return setMsg(msg, 'Celular inválido.');
    if (!re.password.test(password.value)) return setMsg(msg, 'Contraseña insegura.');

    if (users[email.value]) return setMsg(msg, 'Ya existe una cuenta con este correo.');

    users[email.value] = {
      fullName: fullName.value.trim(),
      phone: phone.value.trim(),
      password: password.value,
      failed: 0,
      locked: false
    };
    setUsers(users);
    setMsg(msg, 'Cuenta creada. Ahora puede iniciar sesión.', true);
    form.reset();
  });
}

// -------- Login con bloqueo --------
function initLogin() {
  const email = document.getElementById('loginEmail');
  const password = document.getElementById('loginPassword');
  const togglePwdBtn = document.getElementById('loginTogglePwd');
  const form = document.getElementById('loginForm');
  const msg = document.getElementById('loginMsg');

  togglePassword(togglePwdBtn, password);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const users = getUsers();
    const user = users[email.value];

    if (!user) return setMsg(msg, 'Usuario o contraseña incorrectos.');

    if (user.locked) {
      setMsg(msg, 'Cuenta bloqueada por intentos fallidos.');
      return;
    }

    const ok = password.value === user.password;
    if (!ok) {
      user.failed += 1;
      if (user.failed >= 3) {
        user.locked = true;
        setUsers(users);
        return setMsg(msg, 'Cuenta bloqueada por intentos fallidos.');
      }
      setUsers(users);
      return setMsg(msg, 'Usuario o contraseña incorrectos.');
    }

    // Login correcto
    user.failed = 0;
    setUsers(users);
    setMsg(msg, `Bienvenido al sistema, ${user.fullName}`, true);
    // Aquí puedes redirigir a dashboard.html si lo agregas
  });
}

// -------- Recuperación de contraseña --------
function initRecover() {
  const email = document.getElementById('recEmail');
  const password = document.getElementById('recPassword');
  const togglePwdBtn = document.getElementById('recTogglePwd');
  const form = document.getElementById('recoverForm');
  const msg = document.getElementById('recMsg');

  togglePassword(togglePwdBtn, password);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const users = getUsers();
    const user = users[email.value];

    if (!user) return setMsg(msg, 'No existe una cuenta con este correo.');

    if (!re.password.test(password.value)) return setMsg(msg, 'Contraseña insegura.');

    user.password = password.value;
    user.locked = false;
    user.failed = 0;
    setUsers(users);

    setMsg(msg, 'Contraseña actualizada. Ahora puede iniciar sesión.', true);
    form.reset();
  });
}

// -------- Página de inicio (opcional) --------
// Puedes crear un index.html que enlace a register/login/recover.
