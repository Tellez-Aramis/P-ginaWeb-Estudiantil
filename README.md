Programa estudiantil en el cual se puede ingresar con un usuario. Este puede subir información correspondiente a una materia (como tareas) y leer la información que suben otros usuarios.

Este programa fue hecho en equipo, lo que yo realicé fue el login, base de datos y conexión con esta misma. Este programa se hizo en PHP, HTML, CSS y JS. El manejo de usuarios que se pedía
era que en el login cualquier persona se pudiera registrar e ingresar a la página como estudiante, y mas aparte que un mismo usuario con mismo correo y contraseña puediera ingresar como 
moderador, para esto simplemente se creo una tabla usuarios y otra moderadores, con la cual tenía de FK el id principal de un usuario y para verificar que este fuera un moderador se 
dirigia a la tabla moderadores y verificaba que el usuario tuviera un id de moderador a partir de el id del usuario.

Lo que yo realicé fue hecho Xampp, para manejar la base de datos use PHPMyAdmin, para el Login use PHP para registrar que se pidieron mediante HTML, mas aparte aporte la lógica  de usuarios y
la normalización de la bases datos.

Dejo el link de la página por si desea verificarlo (es de uso gratuito con el infinityfree) http://peerup.infinityfree.io/
