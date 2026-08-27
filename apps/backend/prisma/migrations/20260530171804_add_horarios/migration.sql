-- AlterTable
ALTER TABLE `secretario_especialista` ADD COLUMN `especialidad_id` INTEGER NULL;

-- CreateTable
CREATE TABLE `especialista_horarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `especialista_id` INTEGER NOT NULL,
    `especialidad_id` INTEGER NOT NULL,
    `dia_semana` INTEGER NOT NULL,
    `hora_inicio` VARCHAR(5) NOT NULL,
    `hora_fin` VARCHAR(5) NOT NULL,
    `institucion_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `especialista_horarios_especialista_id_idx`(`especialista_id`),
    INDEX `especialista_horarios_especialidad_id_idx`(`especialidad_id`),
    INDEX `especialista_horarios_institucion_id_idx`(`institucion_id`),
    UNIQUE INDEX `especialista_horarios_especialista_id_especialidad_id_dia_se_key`(`especialista_id`, `especialidad_id`, `dia_semana`, `hora_inicio`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `secretario_especialista_especialidad_id_idx` ON `secretario_especialista`(`especialidad_id`);

-- AddForeignKey
ALTER TABLE `secretario_especialista` ADD CONSTRAINT `secretario_especialista_especialidad_id_fkey` FOREIGN KEY (`especialidad_id`) REFERENCES `especialidades`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_horarios` ADD CONSTRAINT `especialista_horarios_especialista_id_fkey` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_horarios` ADD CONSTRAINT `especialista_horarios_especialidad_id_fkey` FOREIGN KEY (`especialidad_id`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `especialista_horarios` ADD CONSTRAINT `especialista_horarios_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
