-- CreateTable
CREATE TABLE `secretario_especialista` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `especialista_id` INTEGER NOT NULL,
    `secretario_id` INTEGER NOT NULL,
    `institucion_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `secretario_especialista_especialista_id_idx`(`especialista_id`),
    INDEX `secretario_especialista_secretario_id_idx`(`secretario_id`),
    UNIQUE INDEX `secretario_especialista_especialista_id_secretario_id_key`(`especialista_id`, `secretario_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `secretario_especialista` ADD CONSTRAINT `secretario_especialista_especialista_id_fkey` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `secretario_especialista` ADD CONSTRAINT `secretario_especialista_secretario_id_fkey` FOREIGN KEY (`secretario_id`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `secretario_especialista` ADD CONSTRAINT `secretario_especialista_institucion_id_fkey` FOREIGN KEY (`institucion_id`) REFERENCES `instituciones`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
