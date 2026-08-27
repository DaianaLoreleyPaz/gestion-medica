-- AlterTable
ALTER TABLE `turnos` ADD COLUMN `especialidad_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `turnos` ADD CONSTRAINT `turnos_especialidad_id_fkey` FOREIGN KEY (`especialidad_id`) REFERENCES `especialidades`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
