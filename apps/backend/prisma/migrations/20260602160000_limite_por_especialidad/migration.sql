-- AlterTable
ALTER TABLE `especialista_especialidad` ADD COLUMN `max_pacientes_por_dia` INTEGER NULL;

-- AlterTable
ALTER TABLE `especialistas` DROP COLUMN `max_pacientes_por_dia`;
