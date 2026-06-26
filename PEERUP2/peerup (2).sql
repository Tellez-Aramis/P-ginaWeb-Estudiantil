-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 23-06-2026 a las 03:38:39
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `peerup`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `carrera`
--

CREATE TABLE `carrera` (
  `id_c` varchar(3) NOT NULL,
  `nom_carrera` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `carrera`
--

INSERT INTO `carrera` (`id_c`, `nom_carrera`) VALUES
('ISC', 'Ingeniería en Sistem');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `materias`
--

CREATE TABLE `materias` (
  `id_materia` int(11) NOT NULL,
  `nom_materia` varchar(30) NOT NULL,
  `nom_profesor` varchar(30) DEFAULT NULL,
  `id_plan` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mensajes`
--

CREATE TABLE `mensajes` (
  `id_mensaje` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `mensaje` text NOT NULL,
  `fecha_envio` datetime NOT NULL,
  `leido` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `mensajes`
--

INSERT INTO `mensajes` (`id_mensaje`, `sender_id`, `receiver_id`, `mensaje`, `fecha_envio`, `leido`) VALUES
(1, 2, 1, 'Hola amigo', '2026-06-12 17:23:52', 1),
(2, 2, 3, 'Heyyyy', '2026-06-12 22:22:49', 0),
(3, 2, 3, 'Heyyyy', '2026-06-12 22:22:49', 0),
(4, 4, 2, 'Prueba 1', '2026-06-12 22:28:25', 1),
(5, 4, 2, 'Prueba 1', '2026-06-12 22:28:25', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `moderadores`
--

CREATE TABLE `moderadores` (
  `id_moderador` int(11) NOT NULL,
  `fecha_asignacion` date NOT NULL,
  `id_us` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `moderadores`
--

INSERT INTO `moderadores` (`id_moderador`, `fecha_asignacion`, `id_us`) VALUES
(101, '2026-06-09', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones`
--

CREATE TABLE `notificaciones` (
  `id_notif` int(11) NOT NULL,
  `id_us` int(11) NOT NULL,
  `mensaje` text NOT NULL,
  `fecha` datetime NOT NULL,
  `leido` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `plan_estudios`
--

CREATE TABLE `plan_estudios` (
  `id_plan` int(11) NOT NULL,
  `nom_plan` varchar(20) NOT NULL,
  `id_c` varchar(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `publicaciones`
--

CREATE TABLE `publicaciones` (
  `id_post` int(11) NOT NULL,
  `id_us` int(11) DEFAULT NULL,
  `id_materia` int(11) DEFAULT NULL,
  `titulo` varchar(100) NOT NULL,
  `contenido` text NOT NULL,
  `fecha_creacion` datetime NOT NULL,
  `estatus` varchar(20) DEFAULT 'Pendiente',
  `id_moderador_revisor` int(11) DEFAULT NULL,
  `materia` varchar(100) DEFAULT NULL,
  `maestro` varchar(100) DEFAULT NULL,
  `plan_estudio` varchar(50) DEFAULT NULL,
  `tipo_material` varchar(50) DEFAULT NULL,
  `archivo` varchar(255) DEFAULT NULL,
  `fecha_revision` datetime DEFAULT NULL,
  `motivo_rechazo` text DEFAULT NULL,
  `nombre_original` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `publicaciones`
--

INSERT INTO `publicaciones` (`id_post`, `id_us`, `id_materia`, `titulo`, `contenido`, `fecha_creacion`, `estatus`, `id_moderador_revisor`, `materia`, `maestro`, `plan_estudio`, `tipo_material`, `archivo`, `fecha_revision`, `motivo_rechazo`, `nombre_original`) VALUES
(1, 2, NULL, 'Practica 5', 'Es una practica de TryHackMe', '2026-06-12 16:38:09', 'Aprobado', 101, 'Hackeo Etico', 'Victor Sandoval', '2021', 'Trabajo', NULL, '2026-06-12 22:21:45', 'La publicaqcion esta duplicada', NULL),
(2, 2, NULL, 'Practica 5', 'Es una practica de TryHackMe', '2026-06-12 16:38:20', 'Aprobado', 101, 'Hackeo Etico', 'Victor Sandoval', '2021', 'Trabajo', NULL, '2026-06-12 18:16:45', NULL, NULL),
(3, 2, NULL, 'Metodo GET y POST', 'Hice una tarea de los metodos GET y POST', '2026-06-12 19:41:46', 'Aprobado', 101, 'Programacion Web', 'Miguel Angel', '2021', 'Tarea', NULL, '2026-06-12 19:46:23', NULL, NULL),
(4, 2, NULL, 'Diagrama de Entidad-Relacion', 'Se elaboro un diagrama de entidad relacion de una escuela', '2026-06-12 20:44:31', 'Aprobado', 101, 'Construccion de Base de Datos', 'Susana Nonato', '2021', 'Trabajo', NULL, '2026-06-12 22:11:28', NULL, NULL),
(5, 2, NULL, 'Autoridad Certificadora', 'Tarea de que es una CA', '2026-06-12 21:11:29', 'Aprobado', 101, 'Programacion Web', 'Miguel Angel', '2021', 'Tarea', NULL, '2026-06-12 22:11:23', NULL, NULL),
(6, 2, NULL, 'Internet', 'Que es el internet?', '2026-06-12 22:09:59', 'Rechazado', 101, 'Redes y Conectividad', 'Miguel Angel', '2021', 'Tarea', NULL, '2026-06-12 22:11:17', 'Archivo equivocado', NULL),
(7, 5, NULL, 'Proyecto', 'imagen', '2026-06-15 22:58:19', 'Aprobado', 101, 'Programación web', '', '', 'Tarea', 'uploads/1781585899_6a30d7eba4022.jpg', '2026-06-15 22:58:38', NULL, 'WindowsXP_1551719014755.jpg'),
(8, 5, NULL, 'Proyecto', 'Foto', '2026-06-15 23:08:01', 'Aprobado', 101, 'Programación web', '', '', 'Tarea', 'uploads/1781586481_6a30da310473b.png', '2026-06-15 23:08:13', NULL, 'Captura de pantalla (5).png'),
(9, 5, NULL, 'Prueba', 'Contenido de prueba', '2026-06-15 23:08:40', 'Aprobado', 101, NULL, NULL, NULL, NULL, NULL, '2026-06-15 23:24:03', NULL, NULL),
(10, 1, NULL, 'Prueba', 'Hola chavo', '2026-06-15 23:35:39', 'Aprobado', 101, 'Copiladores', 'Jesus', '', 'Tarea', 'uploads/1781588139_6a30e0abe1829.png', '2026-06-15 23:36:04', NULL, 'Captura de pantalla (6).png');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reportes`
--

CREATE TABLE `reportes` (
  `id_report` int(11) NOT NULL,
  `id_post` int(11) NOT NULL,
  `id_us` int(11) NOT NULL,
  `motivo` text NOT NULL,
  `fecha_reporte` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `reportes`
--

INSERT INTO `reportes` (`id_report`, `id_post`, `id_us`, `motivo`, `fecha_reporte`) VALUES
(1, 1, 2, 'Publicacion duplicada', '2026-06-12 22:12:39');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_us` int(11) NOT NULL,
  `nombre` varchar(30) NOT NULL,
  `correo` varchar(30) NOT NULL,
  `password` varchar(255) NOT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `rol` varchar(20) NOT NULL,
  `id_c` varchar(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_us`, `nombre`, `correo`, `password`, `telefono`, `rol`, `id_c`) VALUES
(1, 'Tellez Lopez Gael Aramis', 'leacktellez@gmail.com', '$2y$10$g03aq4UXJXOROAj42s0xcODHcbIxuOaENrw6naIw2N69nBcBL5n9W', '5611256412', 'moderador', 'ISC'),
(2, 'Jimenez Cervantes Rodrigo', 'calienitita@gmail.com', '$2y$10$qDou8/G1ib2ooSpG1L5SxuQf67rmLtd9xcJloOnSGCO8fRxZmACgu', '5685967420', 'estudiante', 'ISC'),
(3, 'Vázquez Bernal Alan Yael', 'yaelbernal@gmail.com', 'yael1234', '5566244734', 'estudiante', 'ISC'),
(4, 'Gatica Peon Roman Arturo', 'elgato@gmail.com', '$2y$10$g03aq4UXJXOROAj42s0xcODHcbIxuOaENrw6naIw2N69nBcBL5n9W', '5611256412', 'estudiante', 'ISC'),
(5, 'Arreola Lopez Rubi', 'Elamordemivida@gmail.com', '$2y$10$oVSl7qmTXcfMp2NJDgXdUuqYBoB5iXaatqjEpoyz.Cu4kiuCcmfp2', '5623215458', 'estudiante', 'ISC');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `carrera`
--
ALTER TABLE `carrera`
  ADD PRIMARY KEY (`id_c`);

--
-- Indices de la tabla `materias`
--
ALTER TABLE `materias`
  ADD PRIMARY KEY (`id_materia`),
  ADD KEY `id_plan` (`id_plan`);

--
-- Indices de la tabla `mensajes`
--
ALTER TABLE `mensajes`
  ADD PRIMARY KEY (`id_mensaje`),
  ADD KEY `sender_id` (`sender_id`),
  ADD KEY `receiver_id` (`receiver_id`);

--
-- Indices de la tabla `moderadores`
--
ALTER TABLE `moderadores`
  ADD PRIMARY KEY (`id_moderador`),
  ADD KEY `id_us` (`id_us`);

--
-- Indices de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD PRIMARY KEY (`id_notif`),
  ADD KEY `id_us` (`id_us`);

--
-- Indices de la tabla `plan_estudios`
--
ALTER TABLE `plan_estudios`
  ADD PRIMARY KEY (`id_plan`),
  ADD KEY `id_c` (`id_c`);

--
-- Indices de la tabla `publicaciones`
--
ALTER TABLE `publicaciones`
  ADD PRIMARY KEY (`id_post`),
  ADD KEY `id_us` (`id_us`),
  ADD KEY `id_materia` (`id_materia`),
  ADD KEY `id_moderador_revisor` (`id_moderador_revisor`);

--
-- Indices de la tabla `reportes`
--
ALTER TABLE `reportes`
  ADD PRIMARY KEY (`id_report`),
  ADD KEY `id_post` (`id_post`),
  ADD KEY `id_us` (`id_us`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_us`),
  ADD UNIQUE KEY `correo` (`correo`),
  ADD KEY `id_c` (`id_c`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `mensajes`
--
ALTER TABLE `mensajes`
  MODIFY `id_mensaje` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  MODIFY `id_notif` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `publicaciones`
--
ALTER TABLE `publicaciones`
  MODIFY `id_post` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `reportes`
--
ALTER TABLE `reportes`
  MODIFY `id_report` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `materias`
--
ALTER TABLE `materias`
  ADD CONSTRAINT `materias_ibfk_1` FOREIGN KEY (`id_plan`) REFERENCES `plan_estudios` (`id_plan`);

--
-- Filtros para la tabla `mensajes`
--
ALTER TABLE `mensajes`
  ADD CONSTRAINT `mensajes_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `usuarios` (`id_us`),
  ADD CONSTRAINT `mensajes_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `usuarios` (`id_us`);

--
-- Filtros para la tabla `moderadores`
--
ALTER TABLE `moderadores`
  ADD CONSTRAINT `moderadores_ibfk_1` FOREIGN KEY (`id_us`) REFERENCES `usuarios` (`id_us`);

--
-- Filtros para la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD CONSTRAINT `notificaciones_ibfk_1` FOREIGN KEY (`id_us`) REFERENCES `usuarios` (`id_us`);

--
-- Filtros para la tabla `plan_estudios`
--
ALTER TABLE `plan_estudios`
  ADD CONSTRAINT `plan_estudios_ibfk_1` FOREIGN KEY (`id_c`) REFERENCES `carrera` (`id_c`);

--
-- Filtros para la tabla `publicaciones`
--
ALTER TABLE `publicaciones`
  ADD CONSTRAINT `publicaciones_ibfk_1` FOREIGN KEY (`id_us`) REFERENCES `usuarios` (`id_us`),
  ADD CONSTRAINT `publicaciones_ibfk_2` FOREIGN KEY (`id_materia`) REFERENCES `materias` (`id_materia`),
  ADD CONSTRAINT `publicaciones_ibfk_3` FOREIGN KEY (`id_moderador_revisor`) REFERENCES `moderadores` (`id_moderador`);

--
-- Filtros para la tabla `reportes`
--
ALTER TABLE `reportes`
  ADD CONSTRAINT `reportes_ibfk_1` FOREIGN KEY (`id_post`) REFERENCES `publicaciones` (`id_post`),
  ADD CONSTRAINT `reportes_ibfk_2` FOREIGN KEY (`id_us`) REFERENCES `usuarios` (`id_us`);

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`id_c`) REFERENCES `carrera` (`id_c`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
