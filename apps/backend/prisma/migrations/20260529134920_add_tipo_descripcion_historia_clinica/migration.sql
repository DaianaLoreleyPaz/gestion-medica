-- AlterTable
ALTER TABLE `historia_clinica` ADD COLUMN `descripcion` TEXT NULL,
    ADD COLUMN `tipo` VARCHAR(50) NOT NULL DEFAULT 'consulta';
