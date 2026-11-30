// ingresar al sistema
const base = [
    {user: 'jefe', pass: '123', rol: 'Jefe de area', url: 'jefe.html'},
    {user: 'enfermero', pass: '123', rol: 'Enfermero/a', url: 'enfermero.html'}
];

// Crear el inventario inicial si todavía no existe
if (localStorage.getItem('inventarioEquipos') === null) {
    const equiposIniciales = [
        {id: 1, nombre: 'Desfibrilador A', disponible: true},
        {id: 2, nombre: 'Electrocardiógrafo B', disponible: true},
        {id: 3, nombre: 'Monitor de signos vitales C', disponible: true},
        {id: 4, nombre: 'Bomba de infusión D', disponible: true}
    ];
    localStorage.setItem('inventarioEquipos', JSON.stringify(equiposIniciales));
}

// arreglo
if (localStorage.getItem('prestamosActivos') === null) {
    localStorage.setItem('prestamosActivos', JSON.stringify([]));
}

// iniciar sesión
function iniciarSesion(e) {
    e.preventDefault();

    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();

    const usuarioAutenticado = base.find(
        u => u.user === inputUser && u.pass === inputPass
    );

    if (usuarioAutenticado) {
        sessionStorage.setItem('sesionActiva', JSON.stringify(usuarioAutenticado));
        window.location.href = usuarioAutenticado.url;
    } else {
        document.getElementById('errorMsg').classList.remove('d-none');
    }
}

// devolver que un usuario con sesión activa vuelva al login
function saltarLoginSiAutenticado() {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));

    if (sesion) {
        window.location.href = sesion.url;
    }
}

// cerrar sesión
function cerrarSesion() {
    sessionStorage.removeItem('sesionActiva');
    window.location.href = 'index.html';
}

// persona tenga permiso para entrar a la página
function verificarAcceso(rolRequerido) {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));

    if (!sesion) {
        alert('Debes iniciar sesion para entrar.');
        window.location.href = 'index.html';
        return false;
    } else if (sesion.rol !== rolRequerido) {
        window.location.href = sesion.url;
        return false;
    } else {
        document.getElementById('infoUsuario').textContent =
            sesion.user + ' (' + sesion.rol + ')';
        return true;
    }
}

// Mostrar el inventario 
function mostrarInventario() {
    const inventario = JSON.parse(localStorage.getItem('inventarioEquipos'));
    const contenedor = document.getElementById('listaInventario');
    let datos = '';

    inventario.forEach(equipo => {
        let estado = 'Disponible';

        if (equipo.disponible === false) {
            estado = 'Prestado';
        }

        datos += `
            <tr>
                <td>${equipo.nombre}</td>
                <td>${estado}</td>
            </tr>
        `;
    });

    contenedor.innerHTML = datos;
}

// equipos que estan disponibles
function mostrarDisponibles() {
    const inventario = JSON.parse(localStorage.getItem('inventarioEquipos'));
    const contenedor = document.getElementById('listaDisponibles');
    let datos = '';

    inventario.forEach(equipo => {
        if (equipo.disponible === true) {
            datos += `
                <div class="col-md-6 mb-3">
                    <div class="card h-100">
                        <div class="card-body">
                         <h5 class="card-title">${equipo.nombre}</h5>
                         <p class="text-success">Disponible</p>
                        <button class="btn btn-success"
                            onclick="solicitarPrestamo(${equipo.id})">
                            Solicitar préstamo
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    });

    if (datos === '') {
        datos = '<p>No hay equipos disponibles.</p>';
    }

    contenedor.innerHTML = datos;
}

// se registra el prestamo de un equipo
function solicitarPrestamo(idEquipo) {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));
    const inventario = JSON.parse(localStorage.getItem('inventarioEquipos'));
    const prestamos = JSON.parse(localStorage.getItem('prestamosActivos'));

    const equipoSeleccionado = inventario.find(equipo => equipo.id === idEquipo);

    if (equipoSeleccionado && equipoSeleccionado.disponible === true) {
        equipoSeleccionado.disponible = false;

        const nuevoPrestamo = {
            idEquipo: equipoSeleccionado.id,
            equipo: equipoSeleccionado.nombre,
            enfermero: sesion.user,
            fecha: new Date().toLocaleString(),
            devuelto: false
        };

        prestamos.push(nuevoPrestamo);

        localStorage.setItem('inventarioEquipos', JSON.stringify(inventario));
        localStorage.setItem('prestamosActivos', JSON.stringify(prestamos));

        alert('Prestamo registrado correctamente.');
        mostrarDisponibles();
        mostrarPrestamos();
    }
}

// prestamos activos del enfermero que inició sesion
function mostrarPrestamos() {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));
    const prestamos = JSON.parse(localStorage.getItem('prestamosActivos'));
    const contenedor = document.getElementById('listaPrestamos');
    let datos = '';

    prestamos.forEach(prestamo => {
        if (prestamo.enfermero === sesion.user && prestamo.devuelto === false) {
            datos += `
                <div class="border rounded p-3 mb-2">
                    <strong>${prestamo.equipo}</strong>
                    <p class="mb-2">Fecha: ${prestamo.fecha}</p>
                    <button class="btn btn-primary btn-sm"
                        onclick="devolverEquipo(${prestamo.idEquipo})">
                        Devolver equipo
                    </button>
                </div>
            `;
        }
    });

    if (datos === '') {
        datos = '<p>No tienes prestamos activos.</p>';
    }

    contenedor.innerHTML = datos;
}

// devolución del equipo
function devolverEquipo(idEquipo) {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));
    const inventario = JSON.parse(localStorage.getItem('inventarioEquipos'));
    const prestamos = JSON.parse(localStorage.getItem('prestamosActivos'));

    const equipoSeleccionado = inventario.find(equipo => equipo.id === idEquipo);

    if (equipoSeleccionado) {
        equipoSeleccionado.disponible = true;
    }

    prestamos.forEach(prestamo => {
        if (prestamo.idEquipo === idEquipo &&
            prestamo.enfermero === sesion.user &&
            prestamo.devuelto === false) {
            prestamo.devuelto = true;
        }
    });

    localStorage.setItem('inventarioEquipos', JSON.stringify(inventario));
    localStorage.setItem('prestamosActivos', JSON.stringify(prestamos));

    alert('Equipo devuelto');
    mostrarDisponibles();
    mostrarPrestamos();
}
