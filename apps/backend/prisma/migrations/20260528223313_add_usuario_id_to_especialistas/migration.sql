-- AlterTable
ALTER TABLE `especialistas` ADD COLUMN `usuario_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `especialistas` ADD CONSTRAINT `especialistas_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
