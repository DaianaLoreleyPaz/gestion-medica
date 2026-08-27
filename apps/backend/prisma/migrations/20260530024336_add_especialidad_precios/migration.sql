-- CreateTable
CREATE TABLE `especialista_especialidad_precios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `especialista_id` INTEGER NOT NULL,
    `especialidad_id` INTEGER NOT NULL,
    `obra_social_id` INTEGER NULL,
    `importe` DECIMAL(10, 2) NOT NULL,
    `institucion_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `especialista_especialidad_precios_especialista_id_idx`(`especialista_id`),
    INDEX `especialista_especialidad_precios_especialidad_id_idx`(`especialidad_id`),
    INDEX `especialista_especialidad_precios_obra_social_id_idx`(`obra_social_id`),
    INDEX `especialista_especialidad_precios_institucion_id_idx`(`institucion_id`),
    UNIQUE INDEX `especialista_especialidad_precios_especialista_id_especialid_key`(`especialista_id`, `especialidad_id`, `obra_social_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `especialista_especialidad_precios` ADD CONSTRAINT `especialista_especialidad_precios_especialista_id_fkey` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_especialidad_precios` ADD CONSTRAINT `especialista_especialidad_precios_especialidad_id_fkey` FOREIGN KEY (`especialidad_id`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_especialidad_precios` ADD CONSTRAINT `especialista_especialidad_precios_obra_social_id_fkey` FOREIGN KEY (`obra_social_id`) REFERENCES `obras_sociales`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_especialidad_precios` ADD CONSTRAINT `especialista_especialidad_precios_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
