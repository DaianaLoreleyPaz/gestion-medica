-- CreateTable
CREATE TABLE `instituciones` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(255) NOT NULL,
    `razon_social` VARCHAR(255) NULL,
    `cuit` VARCHAR(20) NULL,
    `telefono` VARCHAR(50) NULL,
    `email` VARCHAR(255) NULL,
    `direccion` TEXT NULL,
    `logo` VARCHAR(500) NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activa',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `instituciones_estado_idx`(`estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(50) NOT NULL,
    `descripcion` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `roles_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `usuario` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `rol_id` INTEGER NOT NULL,
    `institucion_id` INTEGER NOT NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activo',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `usuarios_institucion_id_estado_idx`(`institucion_id`, `estado`),
    INDEX `usuarios_rol_id_idx`(`rol_id`),
    UNIQUE INDEX `usuarios_usuario_institucion_id_key`(`usuario`, `institucion_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pacientes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `apellido` VARCHAR(100) NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `dni` VARCHAR(20) NOT NULL,
    `telefono` VARCHAR(50) NULL,
    `fecha_nacimiento` DATETIME(3) NULL,
    `direccion` TEXT NULL,
    `email` VARCHAR(255) NULL,
    `observaciones` TEXT NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activo',
    `institucion_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `pacientes_institucion_id_estado_idx`(`institucion_id`, `estado`),
    INDEX `pacientes_apellido_nombre_idx`(`apellido`, `nombre`),
    UNIQUE INDEX `pacientes_dni_institucion_id_key`(`dni`, `institucion_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `obras_sociales` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(255) NOT NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activa',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `obras_sociales_nombre_key`(`nombre`),
    INDEX `obras_sociales_estado_idx`(`estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `especialidades` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(255) NOT NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activa',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `especialidades_nombre_key`(`nombre`),
    INDEX `especialidades_estado_idx`(`estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `especialistas` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `apellido` VARCHAR(100) NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `matricula` VARCHAR(50) NOT NULL,
    `telefono` VARCHAR(50) NULL,
    `email` VARCHAR(255) NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activo',
    `institucion_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `especialistas_institucion_id_estado_idx`(`institucion_id`, `estado`),
    INDEX `especialistas_apellido_nombre_idx`(`apellido`, `nombre`),
    UNIQUE INDEX `especialistas_matricula_institucion_id_key`(`matricula`, `institucion_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `especialista_especialidad` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `especialista_id` INTEGER NOT NULL,
    `especialidad_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `especialista_especialidad_especialista_id_especialidad_id_key`(`especialista_id`, `especialidad_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `especialista_obras_sociales` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `especialista_id` INTEGER NOT NULL,
    `obra_social_id` INTEGER NOT NULL,
    `plus_consulta` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activa',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `especialista_obras_sociales_especialista_id_idx`(`especialista_id`),
    INDEX `especialista_obras_sociales_obra_social_id_idx`(`obra_social_id`),
    UNIQUE INDEX `especialista_obras_sociales_especialista_id_obra_social_id_key`(`especialista_id`, `obra_social_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `turnos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paciente_id` INTEGER NOT NULL,
    `especialista_id` INTEGER NOT NULL,
    `obra_social_id` INTEGER NULL,
    `fecha_hora` DATETIME(3) NOT NULL,
    `motivo` TEXT NULL,
    `observaciones` TEXT NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    `importe` DECIMAL(10, 2) NULL,
    `institucion_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `turnos_paciente_id_idx`(`paciente_id`),
    INDEX `turnos_especialista_id_idx`(`especialista_id`),
    INDEX `turnos_fecha_hora_idx`(`fecha_hora`),
    INDEX `turnos_institucion_id_estado_idx`(`institucion_id`, `estado`),
    INDEX `turnos_institucion_id_especialista_id_fecha_hora_idx`(`institucion_id`, `especialista_id`, `fecha_hora`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `historia_clinica` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paciente_id` INTEGER NOT NULL,
    `especialista_id` INTEGER NOT NULL,
    `institucion_id` INTEGER NOT NULL,
    `diagnostico` TEXT NULL,
    `observaciones` TEXT NULL,
    `tratamiento` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `historia_clinica_paciente_id_idx`(`paciente_id`),
    INDEX `historia_clinica_especialista_id_idx`(`especialista_id`),
    INDEX `historia_clinica_institucion_id_idx`(`institucion_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `archivos_medicos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `historia_clinica_id` INTEGER NOT NULL,
    `nombre_original` VARCHAR(500) NOT NULL,
    `nombre_archivo` VARCHAR(500) NOT NULL,
    `tipo` VARCHAR(100) NOT NULL,
    `tamaño` INTEGER NOT NULL,
    `institucion_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `archivos_medicos_historia_clinica_id_idx`(`historia_clinica_id`),
    INDEX `archivos_medicos_institucion_id_idx`(`institucion_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_rol_id_fkey` FOREIGN KEY (`rol_id`) REFERENCES `roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pacientes` ADD CONSTRAINT `pacientes_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialistas` ADD CONSTRAINT `especialistas_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_especialidad` ADD CONSTRAINT `especialista_especialidad_especialista_id_fkey` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_especialidad` ADD CONSTRAINT `especialista_especialidad_especialidad_id_fkey` FOREIGN KEY (`especialidad_id`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_obras_sociales` ADD CONSTRAINT `especialista_obras_sociales_especialista_id_fkey` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_obras_sociales` ADD CONSTRAINT `especialista_obras_sociales_obra_social_id_fkey` FOREIGN KEY (`obra_social_id`) REFERENCES `obras_sociales`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_paciente_id_fkey` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_especialista_id_fkey` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_obra_social_id_fkey` FOREIGN KEY (`obra_social_id`) REFERENCES `obras_sociales`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historia_clinica` ADD CONSTRAINT `historia_clinica_paciente_id_fkey` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historia_clinica` ADD CONSTRAINT `historia_clinica_especialista_id_fkey` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historia_clinica` ADD CONSTRAINT `historia_clinica_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `archivos_medicos` ADD CONSTRAINT `archivos_medicos_historia_clinica_id_fkey` FOREIGN KEY (`historia_clinica_id`) REFERENCES `historia_clinica`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `archivos_medicos` ADD CONSTRAINT `archivos_medicos_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
