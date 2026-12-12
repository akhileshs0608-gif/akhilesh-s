const { google } = require('googleapis');
const path = require('path');

class GoogleCalendarService {
  constructor() {
    this.auth = null;
    this.calendar = null;
    this.initialize();
  }

async initialize() {
    try {
      // Try to load from environment variables first
      if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
        this.auth = new google.auth.GoogleAuth({
          credentials: {
            client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n')
          },
          scopes: [
            'https://www.googleapis.com/auth/calendar',
            'https://www.googleapis.com/auth/calendar.events'
          ],
        });
      } else {
        // Try to load from JSON file
        const keyFilePath = path.join(__dirname, '../configs/google-service-account.json');
        
        this.auth = new google.auth.GoogleAuth({
          keyFile: keyFilePath,
          scopes: [
            'https://www.googleapis.com/auth/calendar',
            'https://www.googleapis.com/auth/calendar.events'
          ],
        });
      }

      this.authClient = await this.auth.getClient();
      this.calendar = google.calendar({ version: 'v3', auth: this.authClient });
      
      console.log('Google Calendar API initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Google Calendar API:', error);
      console.error('Error details:', error.message);
      
      // More detailed error information
      if (error.message.includes('private_key')) {
        console.error('\n=== SETUP INSTRUCTIONS ===');
        console.error('1. Create a Service Account in Google Cloud Console');
        console.error('2. Enable Calendar API');
        console.error('3. Download JSON key file');
        console.error('4. Save it as configs/google-service-account.json');
        console.error('5. Share your calendar with the service account email');
      }
      
      throw error;
    }
  }
  async createCalendarEvent(eventData) {
    try {
      const {
        summary,
        description,
        startDateTime,
        endDateTime,
        timeZone,
        attendeeEmails,
        location,
        conferenceDataVersion = 1,
        sendNotifications = true
      } = eventData;

      this.authClient.subject = '557067715882-compute@developer.gserviceaccount.com';

      const conferenceData = {
        createRequest: {
          requestId: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      };

      const event = {
        summary: summary || 'Genetic Consultation',
        description: description || 'Genetic consultation appointment',
        start: {
          dateTime: startDateTime,
          timeZone: timeZone,
        },
        end: {
          dateTime: endDateTime,
          timeZone: timeZone,
        },
        attendees: attendeeEmails.map(email => ({
          email: email,
          responseStatus: 'needsAction'
        })),
        conferenceData: conferenceData,
        reminders: {
          useDefault: true,
        },
        guestsCanInviteOthers: false,
        guestsCanModify: false,
        guestsCanSeeOtherGuests: true,
        location: location || 'Online via Google Meet'
      };

      const response = await this.calendar.events.insert({
        calendarId: 'primary',
        resource: event,
        conferenceDataVersion: conferenceDataVersion,
        sendUpdates: sendNotifications ? 'all' : 'none',
      });

      return {
        success: true,
        eventId: response.data.id,
        htmlLink: response.data.htmlLink,
        hangoutLink: response.data.hangoutLink,
        conferenceId: response.data.conferenceData?.conferenceId,
        startTime: response.data.start.dateTime,
        endTime: response.data.end.dateTime,
        organizer: response.data.organizer.email,
        attendees: response.data.attendees
      };
    } catch (error) {
      console.error('Error creating Google Calendar event:', error);
      throw new Error(`Failed to create calendar event: ${error.message}`);
    }
  }

  async updateCalendarEvent(eventId, updates) {
    try {
      // First get the existing event
      const existingEvent = await this.calendar.events.get({
        calendarId: 'primary',
        eventId: eventId
      });

      // Merge updates with existing event
      const updatedEvent = {
        ...existingEvent.data,
        ...updates
      };

      const response = await this.calendar.events.update({
        calendarId: 'primary',
        eventId: eventId,
        resource: updatedEvent,
        sendUpdates: 'all'
      });

      return response.data;
    } catch (error) {
      console.error('Error updating calendar event:', error);
      throw error;
    }
  }

  async cancelCalendarEvent(eventId) {
    try {
      await this.calendar.events.delete({
        calendarId: 'primary',
        eventId: eventId,
        sendUpdates: 'all'
      });
      return { success: true };
    } catch (error) {
      console.error('Error canceling calendar event:', error);
      throw error;
    }
  }

  async getEventStatus(eventId) {
    try {
      const response = await this.calendar.events.get({
        calendarId: 'primary',
        eventId: eventId
      });
      return response.data;
    } catch (error) {
      console.error('Error getting event status:', error);
      throw error;
    }
  }
}

module.exports = new GoogleCalendarService();