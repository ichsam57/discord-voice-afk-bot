require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require("discord.js");
const { joinVoiceChannel, getVoiceConnection } = require("@discordjs/voice");
const express = require("express");

const client = new Client({ intents:[GatewayIntentBits.Guilds] });

function connectVoice(guild){
  return joinVoiceChannel({
    channelId: process.env.VOICE_CHANNEL_ID,
    guildId: guild.id,
    adapterCreator: guild.voiceAdapterCreator,
    selfDeaf: true
  });
}

client.once("ready", async ()=>{
  console.log(`Logged in as ${client.user.tag}`);

  const commands = [
    new SlashCommandBuilder().setName("join").setDescription("Join voice"),
    new SlashCommandBuilder().setName("leave").setDescription("Leave voice")
  ].map(c=>c.toJSON());

  const rest = new REST({version:"10"}).setToken(process.env.TOKEN);
  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
    { body: commands }
  );

  const guild = await client.guilds.fetch(process.env.GUILD_ID);
  connectVoice(guild);

  const app = express();
  app.get("/", (_,res)=>res.send("Bot Online"));
  app.listen(process.env.PORT || 3000);
});

client.on("interactionCreate", async interaction=>{
  if(!interaction.isChatInputCommand()) return;

  const guild = interaction.guild;

  if(interaction.commandName==="join"){
    connectVoice(guild);
    return interaction.reply("Joined voice.");
  }

  if(interaction.commandName==="leave"){
    const conn = getVoiceConnection(guild.id);
    if(conn) conn.destroy();
    return interaction.reply("Left voice.");
  }
});

client.login(process.env.TOKEN);
