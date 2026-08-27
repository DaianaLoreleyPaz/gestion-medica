-- AlterTable
ALTER TABLE `especialistas` 
  ADD COLUMN `invitation_token` VARCHAR(100) NULL,
  ADD COLUMN `email_verified` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `phone_verified` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `invitado_por` INT NULL;

CREATE UNIQUE INDEX `especialistas_invitation_token_key` ON `especialistas`(`invitation_token`);
