/*
  Warnings:

  - You are about to drop the column `max_pacientes_por_dia` on the `especialista_horarios` table. All the data in the column will be lost.
  - You are about to drop the column `horario_respuesta_fin` on the `whatsapp_config` table. All the data in the column will be lost.
  - You are about to drop the column `horario_respuesta_inicio` on the `whatsapp_config` table. All the data in the column will be lost.
  - You are about to drop the column `max_turnos_por_dia` on the `whatsapp_config` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `especialista_horarios` DROP COLUMN `max_pacientes_por_dia`;

-- AlterTable
ALTER TABLE `especialistas` ADD COLUMN `max_pacientes_por_dia` INTEGER NULL;

-- AlterTable
ALTER TABLE `whatsapp_config` DROP COLUMN `horario_respuesta_fin`,
    DROP COLUMN `horario_respuesta_inicio`,
    DROP COLUMN `max_turnos_por_dia`;
