-- AlterTable
ALTER TABLE `especialista_horarios` ADD COLUMN `max_pacientes_por_dia` INTEGER NULL;

-- AlterTable
ALTER TABLE `turnos` ADD COLUMN `origen` VARCHAR(20) NOT NULL DEFAULT 'manual';

-- CreateTable
CREATE TABLE `whatsapp_config` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `institucion_id` INTEGER NOT NULL,
    `whatsapp_number_id` VARCHAR(100) NOT NULL,
    `phone_number` VARCHAR(50) NOT NULL,
    `token_acceso` VARCHAR(500) NOT NULL,
    `app_secret` VARCHAR(500) NULL,
    `verify_token` VARCHAR(100) NOT NULL,
    `api_key` VARCHAR(100) NOT NULL,
    `max_turnos_por_dia` INTEGER NULL,
    `horario_respuesta_inicio` VARCHAR(5) NOT NULL DEFAULT '08:00',
    `horario_respuesta_fin` VARCHAR(5) NOT NULL DEFAULT '20:00',
    `mensaje_bienvenida` TEXT NULL,
    `estado` VARCHAR(20) NOT NULL DEFAULT 'activa',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `whatsapp_config_institucion_id_key`(`institucion_id`),
    UNIQUE INDEX `whatsapp_config_api_key_key`(`api_key`),
    INDEX `whatsapp_config_institucion_id_idx`(`institucion_id`),
    INDEX `whatsapp_config_api_key_idx`(`api_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `whatsapp_config` ADD CONSTRAINT `whatsapp_config_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
