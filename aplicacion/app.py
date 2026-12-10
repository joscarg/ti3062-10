"""Registro de incidentes de seguridad (TI3062-10).

La configuración (base de datos y clave de sesión) NO está en este código:
systemd la entrega desde /etc/incidentes/app.conf, legible solo por root.
"""
import hmac
import os
import secrets
from datetime import timedelta
from functools import wraps

import pymysql
from flask import Flask, abort, flash, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

SEVERIDADES = ["Baja", "Media", "Alta", "Crítica"]
ESTADOS = ["Abierto", "En análisis", "Cerrado"]


def leer_config():
    carpeta = os.environ["CREDENTIALS_DIRECTORY"]
    with open(os.path.join(carpeta, "app.conf"), encoding="utf-8") as archivo:
        return dict(linea.strip().split("=", 1) for linea in archivo if "=" in linea)


CONFIG = leer_config()
HASH_FALSO = generate_password_hash(secrets.token_hex(16))

app = Flask(__name__, template_folder="plantillas", static_folder="estaticos")
app.config.update(
    SECRET_KEY=CONFIG["SECRET_KEY"],
    SESSION_COOKIE_SECURE=True,
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Strict",
    PERMANENT_SESSION_LIFETIME=timedelta(minutes=15),
)


def consultar(sql, parametros=(), insertar=False):
    """Ejecuta una consulta preparada: los datos nunca se pegan dentro del SQL."""
    conexion = pymysql.connect(
        host=CONFIG["DB_HOST"], user=CONFIG["DB_USER"], password=CONFIG["DB_PASS"],
        database=CONFIG["DB_NAME"], charset="utf8mb4", connect_timeout=5,
        cursorclass=pymysql.cursors.DictCursor,
    )
    try:
        with conexion.cursor() as cursor:
            cursor.execute(sql, parametros)
            if insertar:
                conexion.commit()
                return cursor.lastrowid
            return cursor.fetchall()
    finally:
        conexion.close()


def requiere_sesion(vista):
    @wraps(vista)
    def protegida(*args, **kwargs):
        if "usuario_id" not in session:
            return redirect(url_for("ingresar"))
        return vista(*args, **kwargs)
    return protegida


def token_formulario():
    if "token" not in session:
        session["token"] = secrets.token_hex(16)
    return session["token"]


app.jinja_env.globals["token_formulario"] = token_formulario


@app.before_request
def revisar_token():
    if request.method == "POST":
        enviado = request.form.get("token", "")
        if not hmac.compare_digest(enviado.encode(), session.get("token", "").encode()) or not enviado:
            abort(400)


@app.get("/")
def inicio():
    return redirect(url_for("incidentes"))


@app.route("/ingresar", methods=["GET", "POST"])
def ingresar():
    if request.method == "POST":
        usuario = request.form.get("usuario", "").strip()
        clave = request.form.get("clave", "")
        filas = consultar("SELECT id, nombre, clave_hash FROM usuarios WHERE usuario = %s", (usuario,))
        correcto = check_password_hash(filas[0]["clave_hash"] if filas else HASH_FALSO, clave)
        if filas and correcto:
            session.clear()
            session.permanent = True
            session["usuario_id"] = filas[0]["id"]
            session["nombre"] = filas[0]["nombre"]
            return redirect(url_for("incidentes"))
        flash("Usuario o contraseña incorrectos.")
    return render_template("ingresar.html")


@app.post("/salir")
def salir():
    session.clear()
    return redirect(url_for("ingresar"))


@app.get("/incidentes")
@requiere_sesion
def incidentes():
    filas = consultar(
        """SELECT i.id, i.titulo, i.descripcion, i.severidad, i.estado, i.fecha_reporte,
                  u.nombre AS reportado_por, a.nombre AS activo
             FROM incidentes i
             JOIN usuarios u ON u.id = i.usuario_id
             JOIN activos a ON a.id = i.activo_id
            ORDER BY i.id DESC LIMIT 1000""")
    return render_template("incidentes.html", incidentes=filas)


@app.route("/incidentes/nuevo", methods=["GET", "POST"])
@requiere_sesion
def nuevo():
    activos = consultar("SELECT id, nombre FROM activos ORDER BY nombre")
    datos = {}
    if request.method == "POST":
        datos = {campo: request.form.get(campo, "").strip()
                 for campo in ("titulo", "descripcion", "severidad", "estado", "activo_id")}
        errores = []
        if not 5 <= len(datos["titulo"]) <= 120:
            errores.append("El título debe tener entre 5 y 120 caracteres.")
        if not 10 <= len(datos["descripcion"]) <= 2000:
            errores.append("La descripción debe tener entre 10 y 2000 caracteres.")
        if datos["severidad"] not in SEVERIDADES:
            errores.append("Elige una severidad.")
        if datos["estado"] not in ESTADOS:
            errores.append("Elige un estado.")
        if datos["activo_id"] not in [str(a["id"]) for a in activos]:
            errores.append("Elige el activo afectado.")
        if not errores:
            numero = consultar(
                """INSERT INTO incidentes (titulo, descripcion, severidad, estado, activo_id, usuario_id)
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (datos["titulo"], datos["descripcion"], datos["severidad"], datos["estado"],
                 int(datos["activo_id"]), session["usuario_id"]), insertar=True)
            flash(f"Incidente {numero} registrado.")
            return redirect(url_for("incidentes"))
        for error in errores:
            flash(error)
    return render_template("nuevo.html", activos=activos, datos=datos,
                           severidades=SEVERIDADES, estados=ESTADOS)
